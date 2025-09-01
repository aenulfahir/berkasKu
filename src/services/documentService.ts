import { supabase } from '../lib/supabase';

export interface Document {
  id?: string;
  user_id: string;
  title: string;  // Maps to 'name' in UI
  type: string;    // Maps to 'category' in UI
  file_url?: string;
  file_name?: string;
  file_size?: number;
  extracted_data?: any;  // Can store document_number, issue_date, expiry_date, issuer, notes, tags, etc.
  created_at?: string;
  updated_at?: string;
}

export class DocumentService {
  static async uploadFile(file: File, userId: string): Promise<{ path: string; url: string }> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${userId}/${Date.now()}.${fileExt}`;
      
      const { data, error } = await supabase.storage
        .from('documents')
        .upload(fileName, file);

      if (error) {
        throw error;
      }

      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(fileName);

      return {
        path: data.path,
        url: publicUrl
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }
  static async getUserDocuments(userId: string): Promise<Document[]> {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching documents:', error);
      throw error;
    }
  }

  static async getDocumentById(id: string, userId: string): Promise<Document | null> {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('id', id)
        .eq('user_id', userId)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error fetching document:', error);
      return null;
    }
  }

  static async createDocument(
    document: Omit<Document, 'id' | 'created_at' | 'updated_at'>, 
    file?: File
  ): Promise<Document> {
    try {
      let fileData = {};
      
      // Upload file if provided
      if (file) {
        const uploadResult = await this.uploadFile(file, document.user_id);
        fileData = {
          file_url: uploadResult.url,
          file_name: file.name,
          file_size: file.size
        };
      }

      const { data, error } = await supabase
        .from('documents')
        .insert({
          user_id: document.user_id,
          title: document.title,
          type: document.type,
          ...fileData,
          extracted_data: document.extracted_data || {},
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error creating document:', error);
      throw error;
    }
  }

  static async updateDocument(id: string, updates: Partial<Document>, userId: string): Promise<Document> {
    try {
      const { data, error } = await supabase
        .from('documents')
        .update({
          ...updates,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error updating document:', error);
      throw error;
    }
  }

  static async deleteDocument(id: string, userId: string): Promise<void> {
    try {
      // First, get the document to check if it has a file
      const document = await this.getDocumentById(id, userId);
      
      if (document?.file_url) {
        // Extract file path from URL for deletion
        const urlParts = document.file_url.split('/');
        const filePath = urlParts.slice(-2).join('/'); // Get userId/filename part
        await this.deleteFile(filePath);
      }

      // Delete the document record
      const { error } = await supabase
        .from('documents')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error deleting document:', error);
      throw error;
    }
  }

  // Archive functionality removed - not supported by current database schema
  // Use deleteDocument instead or implement soft delete in extracted_data

  static async uploadFile(file: File, userId: string, documentId?: string): Promise<{ path: string; url: string }> {
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `${userId}/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('documents')
        .upload(filePath, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) {
        throw uploadError;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      return {
        path: filePath,
        url: publicUrl
      };
    } catch (error) {
      console.error('Error uploading file:', error);
      throw error;
    }
  }

  static async deleteFile(filePath: string): Promise<void> {
    try {
      const { error } = await supabase.storage
        .from('documents')
        .remove([filePath]);

      if (error) {
        throw error;
      }
    } catch (error) {
      console.error('Error deleting file:', error);
      throw error;
    }
  }

  static async getFileUrl(filePath: string): Promise<string> {
    try {
      const { data: { publicUrl } } = supabase.storage
        .from('documents')
        .getPublicUrl(filePath);

      return publicUrl;
    } catch (error) {
      console.error('Error getting file URL:', error);
      throw error;
    }
  }

  static async searchDocuments(userId: string, query: string): Promise<Document[]> {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .eq('is_archived', false)
        .or(`name.ilike.%${query}%,document_number.ilike.%${query}%,issuer.ilike.%${query}%,category.ilike.%${query}%,notes.ilike.%${query}%`)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error searching documents:', error);
      throw error;
    }
  }

  static async getDocumentsByCategory(userId: string, category: string): Promise<Document[]> {
    try {
      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .eq('category', category)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching documents by category:', error);
      throw error;
    }
  }

  static async getExpiringDocuments(userId: string, days: number = 30): Promise<Document[]> {
    try {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + days);

      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .eq('is_archived', false)
        .lte('expiry_date', futureDate.toISOString().split('T')[0])
        .gte('expiry_date', new Date().toISOString().split('T')[0])
        .order('expiry_date', { ascending: true });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching expiring documents:', error);
      throw error;
    }
  }

  static async getExpiredDocuments(userId: string): Promise<Document[]> {
    try {
      const today = new Date().toISOString().split('T')[0];

      const { data, error } = await supabase
        .from('documents')
        .select('*')
        .eq('user_id', userId)
        .eq('is_archived', false)
        .lt('expiry_date', today)
        .order('expiry_date', { ascending: false });

      if (error) {
        throw error;
      }

      return data || [];
    } catch (error) {
      console.error('Error fetching expired documents:', error);
      throw error;
    }
  }
}