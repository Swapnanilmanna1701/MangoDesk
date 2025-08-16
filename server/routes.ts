import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { generateSummary, countWords, calculateCompressionRatio } from "./services/openai";
import { sendSummaryEmail, validateEmailList } from "./services/email";
import { upload, extractTextFromFile, validateFileContent } from "./services/fileProcessor";
import { generateDocument } from "./services/document";
import { insertSummarySchema, insertEmailLogSchema, insertUserSchema, loginSchema } from "@shared/schema";
import { hashPassword, comparePasswords, generateToken, authenticateToken } from "./auth";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  
  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const validatedData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByUsername(validatedData.username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }
      
      const existingEmail = await storage.getUserByEmail(validatedData.email);
      if (existingEmail) {
        return res.status(400).json({ message: "Email already exists" });
      }
      
      // Hash password
      const hashedPassword = await hashPassword(validatedData.password);
      
      // Create user
      const user = await storage.createUser({
        ...validatedData,
        password: hashedPassword,
      });
      
      // Generate token
      const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email,
      });
      
      // Return user without password
      const { password, ...userWithoutPassword } = user;
      res.status(201).json({ user: userWithoutPassword, token });
    } catch (error: any) {
      console.error("Registration error:", error);
      res.status(400).json({ message: error.message || "Registration failed" });
    }
  });
  
  app.post("/api/auth/login", async (req, res) => {
    try {
      const { username, password } = loginSchema.parse(req.body);
      
      // Find user
      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Verify password
      const isValid = await comparePasswords(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }
      
      // Generate token
      const token = generateToken({
        userId: user.id,
        username: user.username,
        email: user.email,
      });
      
      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword, token });
    } catch (error: any) {
      console.error("Login error:", error);
      res.status(400).json({ message: error.message || "Login failed" });
    }
  });
  
  app.get("/api/auth/me", authenticateToken, async (req, res) => {
    try {
      const user = await storage.getUser(req.user!.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });
  
  app.post("/api/auth/logout", (req, res) => {
    // With JWT, logout is handled on the client side by removing the token
    res.json({ message: "Logged out successfully" });
  });
  
  // File upload endpoint (protected)
  app.post("/api/upload", authenticateToken, upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const extractedText = await extractTextFromFile(req.file);
      validateFileContent(extractedText);

      res.json({ 
        text: extractedText,
        filename: req.file.originalname,
        size: req.file.size
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Generate summary endpoint (protected)
  app.post("/api/summaries", authenticateToken, async (req, res) => {
    try {
      const { originalTranscript, customPrompt, title } = req.body;

      if (!originalTranscript || !customPrompt) {
        return res.status(400).json({ message: "Missing required fields" });
      }

      validateFileContent(originalTranscript);

      const startTime = Date.now();
      const generatedSummary = await generateSummary(originalTranscript, customPrompt);
      const generationTime = Date.now() - startTime;

      const summaryData = insertSummarySchema.parse({
        userId: req.user!.userId,
        title: title || "Untitled Summary",
        originalTranscript,
        customPrompt,
        generatedSummary,
        wordCount: countWords(generatedSummary),
        generationTime,
        status: "draft"
      });

      const summary = await storage.createSummary(summaryData);

      res.json({
        ...summary,
        compressionRatio: calculateCompressionRatio(originalTranscript, generatedSummary)
      });
    } catch (error: any) {
      console.error("Summary generation error:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Update summary endpoint (protected)
  app.patch("/api/summaries/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      if (updates.generatedSummary) {
        updates.wordCount = countWords(updates.generatedSummary);
      }

      const updatedSummary = await storage.updateSummary(id, updates);
      
      if (!updatedSummary) {
        return res.status(404).json({ message: "Summary not found" });
      }

      res.json(updatedSummary);
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // Send email endpoint (protected)
  app.post("/api/summaries/:id/email", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const { recipients, subject, message, includePdf } = req.body;

      const summary = await storage.getSummary(id);
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }

      const emailRecipients = validateEmailList(recipients);

      await sendSummaryEmail({
        recipients: emailRecipients,
        subject: subject || `Meeting Summary: ${summary.title}`,
        summary: summary,
        additionalMessage: message,
        includePdf: includePdf || false,
        includeDocx: req.body.includeDocx || false
      });

      // Log the email
      const emailLogData = insertEmailLogSchema.parse({
        summaryId: id,
        recipients: JSON.stringify(emailRecipients),
        subject: subject || `Meeting Summary: ${summary.title}`,
        message: message || null,
        includePdf: includePdf || false,
        status: "sent"
      });

      await storage.createEmailLog(emailLogData);

      // Update summary status to sent
      await storage.updateSummary(id, { status: "sent" });

      res.json({ message: "Email sent successfully" });
    } catch (error: any) {
      console.error("Email sending error:", error);
      
      // Try to log the failed email attempt
      try {
        const emailLogData = insertEmailLogSchema.parse({
          summaryId: req.params.id,
          recipients: JSON.stringify([req.body.recipients]),
          subject: req.body.subject || "Failed Email",
          message: req.body.message || null,
          includePdf: req.body.includePdf || false,
          status: "failed"
        });
        await storage.createEmailLog(emailLogData);
      } catch (logError) {
        console.error("Failed to log email error:", logError);
      }

      res.status(500).json({ message: error.message });
    }
  });

  // Get user summaries (protected)
  app.get("/api/summaries", authenticateToken, async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const summaries = await storage.getUserSummaries(req.user!.userId, limit);
      res.json(summaries);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single summary (protected)
  app.get("/api/summaries/:id", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const summary = await storage.getSummary(id);
      
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }

      res.json(summary);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Download summary as PDF (protected)
  app.get("/api/summaries/:id/download/pdf", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const summary = await storage.getSummary(id);
      
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }

      const pdfBuffer = await generateDocument({
        summary,
        format: 'pdf',
        includeMetadata: true
      });

      const filename = `${summary.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_summary.pdf`;
      
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', pdfBuffer.length);
      
      res.send(pdfBuffer);
    } catch (error: any) {
      console.error('PDF generation error:', error);
      res.status(500).json({ message: 'Failed to generate PDF: ' + error.message });
    }
  });

  // Download summary as DOCX (protected)
  app.get("/api/summaries/:id/download/docx", authenticateToken, async (req, res) => {
    try {
      const { id } = req.params;
      const summary = await storage.getSummary(id);
      
      if (!summary) {
        return res.status(404).json({ message: "Summary not found" });
      }

      const docxBuffer = await generateDocument({
        summary,
        format: 'docx',
        includeMetadata: true
      });

      const filename = `${summary.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_summary.docx`;
      
      res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Length', docxBuffer.length);
      
      res.send(docxBuffer);
    } catch (error: any) {
      console.error('DOCX generation error:', error);
      res.status(500).json({ message: 'Failed to generate DOCX: ' + error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
