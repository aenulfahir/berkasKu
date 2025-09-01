// AI Service for document recognition and chatbot functionality

const AI_BASE_URL = 'https://ai.sumopod.com';
const AI_API_KEY = 'sk-Jzd0TbmT28CipTg5uY3bVQ';

interface AIResponse {
  choices: Array<{
    message: {
      content: string;
    };
  }>;
}

export interface DocumentAnalysisResult {
  documentType: 'KTP' | 'SIM' | 'PASPOR' | 'KARTU_KELUARGA' | 'AKTA_LAHIR' | 'UNKNOWN';
  extractedData: {
    number?: string;
    name?: string;
    birthDate?: string;
    address?: string;
    issuingAuthority?: string;
    validUntil?: string;
    [key: string]: any;
  };
  confidence: number;
}

class AIService {
  private async makeRequest(messages: Array<{ role: string; content: string }>) {
    try {
      const response = await fetch(`${AI_BASE_URL}/v1/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'gpt-4.1-nano',
          messages,
          temperature: 0.3,
        }),
      });

      if (!response.ok) {
        throw new Error(`AI API Error: ${response.status}`);
      }

      const data: AIResponse = await response.json();
      return data.choices[0]?.message?.content || '';
    } catch (error) {
      console.error('AI Service Error:', error);
      throw error;
    }
  }

  // Analyze OCR text to determine document type and extract structured data
  async analyzeDocument(ocrText: string): Promise<DocumentAnalysisResult> {
    const prompt = `
Analisis teks OCR berikut dan tentukan jenis dokumen serta ekstrak informasi penting:

Teks OCR:
${ocrText}

Tugas:
1. Identifikasi jenis dokumen (KTP, SIM, PASPOR, KARTU_KELUARGA, AKTA_LAHIR, atau UNKNOWN)
2. Ekstrak data penting sesuai jenis dokumen
3. Berikan tingkat kepercayaan (0-100)

Format respons dalam JSON:
{
  "documentType": "jenis_dokumen",
  "extractedData": {
    "number": "nomor_dokumen",
    "name": "nama_lengkap",
    "birthDate": "tanggal_lahir",
    "address": "alamat",
    "issuingAuthority": "instansi_penerbit",
    "validUntil": "berlaku_hingga"
  },
  "confidence": tingkat_kepercayaan
}

Hanya berikan JSON, tanpa penjelasan tambahan.`;

    try {
      const response = await this.makeRequest([
        { role: 'user', content: prompt }
      ]);

      // Parse JSON response
      const result = JSON.parse(response);
      return result as DocumentAnalysisResult;
    } catch (error) {
      console.error('Document analysis error:', error);
      // Fallback to basic analysis
      return this.basicDocumentAnalysis(ocrText);
    }
  }

  // Fallback basic document analysis
  private basicDocumentAnalysis(text: string): DocumentAnalysisResult {
    const upperText = text.toUpperCase();
    let documentType: DocumentAnalysisResult['documentType'] = 'UNKNOWN';
    const extractedData: any = {};

    // Detect document type
    if (upperText.includes('KARTU TANDA PENDUDUK') || upperText.includes('KTP')) {
      documentType = 'KTP';
    } else if (upperText.includes('SURAT IZIN MENGEMUDI') || upperText.includes('SIM')) {
      documentType = 'SIM';
    } else if (upperText.includes('PASPOR') || upperText.includes('PASSPORT')) {
      documentType = 'PASPOR';
    } else if (upperText.includes('KARTU KELUARGA')) {
      documentType = 'KARTU_KELUARGA';
    } else if (upperText.includes('AKTA LAHIR')) {
      documentType = 'AKTA_LAHIR';
    }

    // Extract basic data
    const nikPattern = /(?:NIK|NO\.?\s*ID)[:\s]*([0-9]{16})/i;
    const nikMatch = text.match(nikPattern);
    if (nikMatch) {
      extractedData.number = nikMatch[1];
    }

    const namePattern = /(?:NAMA|NAME)[:\s]*([A-Z\s]+)/i;
    const nameMatch = text.match(namePattern);
    if (nameMatch) {
      extractedData.name = nameMatch[1].trim();
    }

    return {
      documentType,
      extractedData,
      confidence: documentType === 'UNKNOWN' ? 30 : 70
    };
  }

  // Chatbot functionality
  async getChatResponse(message: string, context: string[] = []): Promise<string> {
    try {
      const messages = [
        {
          role: 'system',
          content: 'Anda adalah asisten virtual BerkasKu yang membantu pengguna mengelola dokumen. Berikan jawaban yang informatif dan membantu dalam bahasa Indonesia. Gunakan konteks percakapan sebelumnya untuk memberikan jawaban yang lebih relevan.'
        }
      ];

      // Add context messages if available
      if (context.length > 0) {
        messages.push({
          role: 'system',
          content: `Konteks percakapan sebelumnya: ${context.join(' ')}`
        });
      }

      messages.push({
        role: 'user',
        content: message
      });

      const response = await this.makeRequest(messages);
      return response;
    } catch (error) {
      console.error('Chatbot error:', error);
      return 'Maaf, saya sedang mengalami gangguan. Silakan coba lagi nanti atau hubungi support untuk bantuan lebih lanjut.';
    }
  }

  // Get FAQ suggestions
  async getFAQSuggestions(): Promise<string[]> {
    const prompt = 'Berikan 5 pertanyaan FAQ yang paling umum untuk aplikasi manajemen dokumen digital. Format: array string JSON.';
    
    try {
      const response = await this.makeRequest([
        { role: 'user', content: prompt }
      ]);
      
      const suggestions = JSON.parse(response);
      return Array.isArray(suggestions) ? suggestions : [
        'Bagaimana cara upload dokumen?',
        'Apakah data saya aman?',
        'Bagaimana cara mencari dokumen?',
        'Bisakah saya backup dokumen?',
        'Format file apa yang didukung?'
      ];
    } catch (error) {
      return [
        'Bagaimana cara upload dokumen?',
        'Apakah data saya aman?',
        'Bagaimana cara mencari dokumen?',
        'Bisakah saya backup dokumen?',
        'Format file apa yang didukung?'
      ];
    }
  }
}

export const aiService = new AIService();