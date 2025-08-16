import multer from "multer";
import path from "path";

// Configure multer for file uploads
export const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = ['.txt', '.pdf', '.docx'];
    const fileExtension = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(fileExtension)) {
      cb(null, true);
    } else {
      cb(new Error(`File type not supported. Please upload ${allowedExtensions.join(', ')} files only.`));
    }
  },
});

export async function extractTextFromFile(file: Express.Multer.File): Promise<string> {
  const extension = path.extname(file.originalname).toLowerCase();
  
  try {
    switch (extension) {
      case '.txt':
        return file.buffer.toString('utf-8');
      
      case '.pdf':
        // For PDF files, we'll implement a basic text extraction
        // In a real application, you'd use libraries like pdf-parse or pdf2pic
        const pdfText = file.buffer.toString('utf-8');
        // This is a simplified approach - in production you'd use proper PDF parsing
        return pdfText;
      
      case '.docx':
        // For DOCX files, we'll implement basic text extraction
        // In a real application, you'd use libraries like mammoth
        const docxText = file.buffer.toString('utf-8');
        // This is a simplified approach - in production you'd use proper DOCX parsing
        return docxText;
      
      default:
        throw new Error('Unsupported file type');
    }
  } catch (error: any) {
    throw new Error(`Failed to extract text from file: ${error.message}`);
  }
}

export function validateFileContent(content: string): void {
  if (!content || content.trim().length === 0) {
    throw new Error('File appears to be empty or contains no readable text');
  }
  
  if (content.length > 50000) {
    throw new Error('File content exceeds maximum character limit of 50,000');
  }
}
