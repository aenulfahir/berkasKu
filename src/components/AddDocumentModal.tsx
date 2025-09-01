import React, { useState, useRef, useCallback } from 'react';
import { Camera, Upload, FileText, Scan, FolderOpen, Image, X, Check, AlertCircle, Save } from 'lucide-react';
import Tesseract from 'tesseract.js';
import type { Document } from '../types';
import { DocumentType, DocumentStatus } from '../types';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { aiService, type DocumentAnalysisResult } from '../services/aiService';

interface AddDocumentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (formData: any, file?: File) => Promise<void>;
  isUploading?: boolean;
}

const AddDocumentModal: React.FC<AddDocumentModalProps> = ({ isOpen, onClose, onSubmit, isUploading = false }) => {
  const { theme } = useTheme();
  const { language } = useLanguage();
  const [currentStep, setCurrentStep] = useState<'input' | 'scan'>('input');
  const [isDragOver, setIsDragOver] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [scanResult, setScanResult] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const [formData, setFormData] = useState({
    type: DocumentType.KTP,
    name: '',
    number: '',
    issueDate: '',
    expiryDate: '',
    issuingAuthority: '',
    reminderDays: 30,
    notes: ''
  });

  const documentTypes = [
    { value: DocumentType.KTP, label: language === 'id' ? 'Kartu Tanda Penduduk (KTP)' : 'ID Card (KTP)' },
    { value: DocumentType.SIM_A, label: 'SIM A' },
    { value: DocumentType.SIM_B, label: 'SIM B' },
    { value: DocumentType.SIM_C, label: 'SIM C' },
    { value: DocumentType.PASSPORT, label: language === 'id' ? 'Paspor' : 'Passport' },
    { value: DocumentType.STNK, label: 'STNK' },
    { value: DocumentType.BPKB, label: 'BPKB' },
    { value: DocumentType.KK, label: language === 'id' ? 'Kartu Keluarga (KK)' : 'Family Card (KK)' },
    { value: DocumentType.AKTA_LAHIR, label: language === 'id' ? 'Akta Kelahiran' : 'Birth Certificate' },
    { value: DocumentType.NPWP, label: 'NPWP' },
    { value: DocumentType.BPJS_KESEHATAN, label: language === 'id' ? 'BPJS Kesehatan' : 'BPJS Health' },
    { value: DocumentType.BPJS_KETENAGAKERJAAN, label: language === 'id' ? 'BPJS Ketenagakerjaan' : 'BPJS Employment' }
  ];

  // Handle drag and drop
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileUpload(files[0]);
    }
  }, []);

  // Extract document information from OCR text
  const extractDocumentInfo = (text: string) => {
    const lines = text.split('\n').map(line => line.trim());
    const result: any = {};
    
    // Look for NIK/ID number patterns
    const nikPattern = /(?:NIK|ID|NO\.?\s*ID)[:\s]*([0-9]{16})/i;
    const nikMatch = text.match(nikPattern);
    if (nikMatch) {
      result.number = nikMatch[1];
    }
    
    // Look for name patterns
    const namePattern = /(?:NAMA|NAME)[:\s]*([A-Z\s]+)/i;
    const nameMatch = text.match(namePattern);
    if (nameMatch) {
      result.name = `KTP ${nameMatch[1].trim()}`;
    }
    
    // Look for issuing authority
    const authorityPattern = /(?:DINAS|DISDUKCAPIL|CIVIL)[\s\S]*?(?:KOTA|KABUPATEN|CITY)[\s\S]*?([A-Z\s]+)/i;
    const authorityMatch = text.match(authorityPattern);
    if (authorityMatch) {
      result.issuingAuthority = authorityMatch[0].trim();
    }
    
    return Object.keys(result).length > 0 ? result : null;
  };

  // Handle file upload and OCR processing
  const handleFileUpload = useCallback(async (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert(language === 'id' ? 'Hanya file gambar yang didukung' : 'Only image files are supported');
      return;
    }

    setSelectedFile(file);
    setIsProcessing(true);
    setCurrentStep('scan');
    
    try {
      // First, perform OCR to extract text
      const { data: { text } } = await Tesseract.recognize(
        file,
        'ind+eng', // Support Indonesian and English
        {
          logger: m => {
            if (m.status === 'recognizing text') {
              console.log(`OCR Progress: ${Math.round(m.progress * 100)}%`);
            }
          }
        }
      );

      setScanResult(text);

      // Use AI service for intelligent document analysis
      try {
        const analysisResult: DocumentAnalysisResult = await aiService.analyzeDocument(text);
        
        if (analysisResult.confidence > 50) {
          // Map document type to form enum
          let documentType = 'KTP'; // default
          switch (analysisResult.documentType) {
            case 'SIM':
              documentType = 'SIM';
              break;
            case 'PASPOR':
              documentType = 'Paspor';
              break;
            case 'KARTU_KELUARGA':
              documentType = 'Kartu Keluarga';
              break;
            case 'AKTA_LAHIR':
              documentType = 'Akta Lahir';
              break;
            default:
              documentType = 'KTP';
          }
          
          setFormData(prev => ({
            ...prev,
            type: documentType,
            name: analysisResult.extractedData.name || prev.name,
            number: analysisResult.extractedData.number || prev.number,
            issuingAuthority: analysisResult.extractedData.issuingAuthority || prev.issuingAuthority
          }));
          
          // Auto-navigate back to form after successful AI analysis
          setTimeout(() => {
            setCurrentStep('input');
          }, 2000);
        } else {
          // Fallback to basic extraction if AI confidence is low
          const extractedData = extractDocumentInfo(text);
          
          if (extractedData) {
            setFormData(prev => ({
              ...prev,
              ...extractedData
            }));
            setTimeout(() => {
              setCurrentStep('input');
            }, 2000);
          } else {
            setTimeout(() => {
              setCurrentStep('input');
              alert(language === 'id' 
                ? 'Tidak dapat mengenali format dokumen. Silakan isi manual.' 
                : 'Cannot recognize document format. Please fill manually.'
              );
            }, 1500);
          }
        }
      } catch (aiError) {
        console.error('AI analysis failed, using basic extraction:', aiError);
        // Fallback to basic extraction
        const extractedData = extractDocumentInfo(text);
        
        if (extractedData) {
          setFormData(prev => ({
            ...prev,
            ...extractedData
          }));
          setTimeout(() => {
            setCurrentStep('input');
          }, 2000);
        } else {
          setTimeout(() => {
            setCurrentStep('input');
            alert(language === 'id' 
              ? 'Tidak dapat mengenali format dokumen. Silakan isi manual.' 
              : 'Cannot recognize document format. Please fill manually.'
            );
          }, 1500);
        }
      }
    } catch (error) {
      console.error('Document processing failed:', error);
      alert(language === 'id' ? 'Gagal memproses gambar' : 'Failed to process image');
    } finally {
      setIsProcessing(false);
    }
  }, [language]);

  // Handle camera capture
  const handleCameraCapture = useCallback(() => {
    if (cameraInputRef.current) {
      cameraInputRef.current.click();
    }
  }, []);

  // Handle file input change (for both camera and file browser)
  const handleFileInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
    // Reset input value to allow same file selection
    event.target.value = '';
  }, [handleFileUpload]);

  // Handle gallery upload (images only)
  const handleGalleryUpload = () => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = 'image/*';
      fileInputRef.current.click();
    }
  };

  // Handle file browser (all files)
  const handleFileBrowser = () => {
    if (fileInputRef.current) {
      fileInputRef.current.accept = '*';
      fileInputRef.current.click();
    }
  };



  // Reset scan state
  const resetScan = () => {
    setCurrentStep('input');
    setScanResult('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const newDocument = {
      ...formData,
      issueDate: new Date(formData.issueDate),
      expiryDate: new Date(formData.expiryDate),
      status: DocumentStatus.ACTIVE // Default status
    };
    
    try {
      await onSubmit(newDocument, selectedFile || undefined);
      onClose();
      
      // Reset form
      setFormData({
        type: DocumentType.KTP,
        name: '',
        number: '',
        issueDate: '',
        expiryDate: '',
        issuingAuthority: '',
        reminderDays: 30,
        notes: ''
      });
      setSelectedFile(null);
      setScanResult('');
      setCurrentStep('input');
    } catch (error) {
      console.error('Error submitting document:', error);
      alert(language === 'id' ? 'Gagal menyimpan dokumen. Silakan coba lagi.' : 'Failed to save document. Please try again.');
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'reminderDays' ? parseInt(value) : value
    }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className={`${theme === 'dark' ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'} rounded-2xl shadow-2xl w-full max-w-4xl max-h-[95vh] overflow-hidden animate-scale-in flex flex-col`}>
        {/* Header */}
        <div className={`sticky top-0 ${theme === 'dark' ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center">
                <FileText className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-xl font-bold">
                  {language === 'id' ? 'Tambah Dokumen Baru' : 'Add New Document'}
                </h2>
                <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                  {language === 'id' ? 'Gunakan OCR untuk input otomatis' : 'Use OCR for automatic input'}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className={`${theme === 'dark' ? 'text-gray-400 hover:text-white hover:bg-gray-700' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'} transition-all duration-200 p-2 rounded-full`}
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {currentStep === 'input' && (
            <>
              {/* Input Methods Section */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h3 className="text-lg font-semibold mb-4">
                  {language === 'id' ? 'Pilih Metode Input' : 'Choose Input Method'}
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {/* Camera OCR */}
                  <button
                    type="button"
                    onClick={handleCameraCapture}
                    className={`p-4 rounded-xl border-2 border-dashed transition-all duration-300 hover:scale-105 ${
                      theme === 'dark' 
                        ? 'border-gray-600 hover:border-blue-500 bg-gray-700 hover:bg-gray-600' 
                        : 'border-gray-300 hover:border-blue-500 bg-gray-50 hover:bg-blue-50'
                    }`}
                  >
                    <Camera className="w-8 h-8 mx-auto mb-2 text-blue-500" />
                    <p className="text-sm font-medium">
                      {language === 'id' ? 'Kamera' : 'Camera'}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {language === 'id' ? 'Foto dokumen' : 'Photo document'}
                    </p>
                  </button>

                  {/* Gallery Upload */}
                  <button
                    type="button"
                    onClick={handleGalleryUpload}
                    className={`p-4 rounded-xl border-2 border-dashed transition-all duration-300 hover:scale-105 ${
                      theme === 'dark' 
                        ? 'border-gray-600 hover:border-green-500 bg-gray-700 hover:bg-gray-600' 
                        : 'border-gray-300 hover:border-green-500 bg-gray-50 hover:bg-green-50'
                    }`}
                  >
                    <Image className="w-8 h-8 mx-auto mb-2 text-green-500" />
                    <p className="text-sm font-medium">
                      {language === 'id' ? 'Galeri' : 'Gallery'}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {language === 'id' ? 'Pilih gambar' : 'Select image'}
                    </p>
                  </button>

                  {/* File Browser */}
                  <button
                    type="button"
                    onClick={handleFileBrowser}
                    className={`p-4 rounded-xl border-2 border-dashed transition-all duration-300 hover:scale-105 ${
                      theme === 'dark' 
                        ? 'border-gray-600 hover:border-purple-500 bg-gray-700 hover:bg-gray-600' 
                        : 'border-gray-300 hover:border-purple-500 bg-gray-50 hover:bg-purple-50'
                    }`}
                  >
                    <FolderOpen className="w-8 h-8 mx-auto mb-2 text-purple-500" />
                    <p className="text-sm font-medium">
                      {language === 'id' ? 'File Browser' : 'File Browser'}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {language === 'id' ? 'Cari file' : 'Browse files'}
                    </p>
                  </button>

                  {/* Manual Input */}
                  <div className={`p-4 rounded-xl border-2 border-dashed ${
                    theme === 'dark' 
                      ? 'border-gray-600 bg-gray-700' 
                      : 'border-gray-300 bg-gray-50'
                  }`}>
                    <FileText className="w-8 h-8 mx-auto mb-2 text-orange-500" />
                    <p className="text-sm font-medium">
                      {language === 'id' ? 'Manual' : 'Manual'}
                    </p>
                    <p className={`text-xs ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {language === 'id' ? 'Input manual' : 'Manual input'}
                    </p>
                  </div>
                </div>

                {/* Drag & Drop Area */}
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`mt-6 p-8 rounded-xl border-2 border-dashed transition-all duration-300 ${
                    isDragOver
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20 scale-105'
                      : theme === 'dark'
                      ? 'border-gray-600 bg-gray-700 hover:border-gray-500'
                      : 'border-gray-300 bg-gray-50 hover:border-gray-400'
                  }`}
                >
                  <div className="text-center">
                    <Upload className={`w-12 h-12 mx-auto mb-4 ${
                      isDragOver ? 'text-blue-500' : theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
                    }`} />
                    <p className="text-lg font-medium mb-2">
                      {language === 'id' ? 'Drag & Drop Gambar' : 'Drag & Drop Image'}
                    </p>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {language === 'id' 
                        ? 'Seret gambar dokumen ke sini untuk OCR otomatis' 
                        : 'Drag document image here for automatic OCR'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Hidden file inputs */}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInputChange}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileInputChange}
                className="hidden"
              />
            </>
          )}

          {currentStep === 'scan' && (
            <div className="p-6">
              <div className="text-center">
                {isProcessing ? (
                  <div className="animate-pulse">
                    <Scan className="w-16 h-16 mx-auto mb-4 text-blue-500 animate-spin" />
                    <h3 className="text-lg font-semibold mb-2">
                      {language === 'id' ? 'Memproses Gambar...' : 'Processing Image...'}
                    </h3>
                    <p className={`text-sm ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                      {language === 'id' ? 'Menganalisis dokumen dengan OCR' : 'Analyzing document with OCR'}
                    </p>
                  </div>
                ) : (
                  <div>
                    <Check className="w-16 h-16 mx-auto mb-4 text-green-500" />
                    <h3 className="text-lg font-semibold mb-4">
                      {language === 'id' ? 'Hasil OCR' : 'OCR Result'}
                    </h3>
                    <div className={`p-4 rounded-lg ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-100'} text-left mb-4`}>
                      <pre className="text-sm whitespace-pre-wrap">{scanResult}</pre>
                    </div>
                    <div className="flex justify-center space-x-4">
                      <button
                        type="button"
                        onClick={resetScan}
                        className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
                      >
                        {language === 'id' ? 'Scan Ulang' : 'Scan Again'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCurrentStep('input')}
                        className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
                      >
                        {language === 'id' ? 'Lanjutkan' : 'Continue'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {/* Document Form */}
          <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="mb-6">
            <h3 className="text-lg font-semibold mb-4 flex items-center">
              <FileText className="w-5 h-5 mr-2 text-blue-500" />
              {language === 'id' ? 'Informasi Dokumen' : 'Document Information'}
            </h3>
            
            {scanResult && (
              <div className={`mb-4 p-3 rounded-lg border-l-4 border-green-500 ${
                theme === 'dark' ? 'bg-green-900/20' : 'bg-green-50'
              }`}>
                <div className="flex items-center">
                  <Check className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-sm font-medium text-green-700 dark:text-green-400">
                    {language === 'id' ? 'Data terisi otomatis dari OCR' : 'Data auto-filled from OCR'}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Jenis Dokumen' : 'Document Type'} *
              </label>
              <select
                name="type"
                value={formData.type}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 focus:bg-gray-50'
                } hover:shadow-md`}
                required
              >
                {documentTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Nama Dokumen' : 'Document Name'} *
              </label>
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:bg-gray-50'
                } hover:shadow-md focus:scale-105`}
                placeholder={language === 'id' ? 'Contoh: KTP Ahmad Wijaya' : 'Example: John Doe ID Card'}
                required
              />
            </div>

            <div className="space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Nomor Dokumen' : 'Document Number'} *
              </label>
              <input
                type="text"
                name="number"
                value={formData.number}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:bg-gray-50'
                } hover:shadow-md`}
                placeholder={language === 'id' ? 'Nomor dokumen' : 'Document number'}
                required
              />
            </div>

            <div className="space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Instansi Penerbit' : 'Issuing Authority'} *
              </label>
              <input
                type="text"
                name="issuingAuthority"
                value={formData.issuingAuthority}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:bg-gray-50'
                } hover:shadow-md`}
                placeholder={language === 'id' ? 'Contoh: Disdukcapil Jakarta Barat' : 'Example: Civil Registration Office'}
                required
              />
            </div>

            <div className="space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Tanggal Terbit' : 'Issue Date'} *
              </label>
              <input
                type="date"
                name="issueDate"
                value={formData.issueDate}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 focus:bg-gray-50'
                } hover:shadow-md`}
                required
              />
            </div>

            <div className="space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Tanggal Berakhir' : 'Expiry Date'} *
              </label>
              <input
                type="date"
                name="expiryDate"
                value={formData.expiryDate}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 focus:bg-gray-50'
                } hover:shadow-md`}
                required
              />
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Pengingat (hari sebelum berakhir)' : 'Reminder (days before expiry)'}
              </label>
              <select
                name="reminderDays"
                value={formData.reminderDays}
                onChange={handleChange}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 focus:bg-gray-50'
                } hover:shadow-md`}
              >
                <option value={7}>{language === 'id' ? '7 hari' : '7 days'}</option>
                <option value={14}>{language === 'id' ? '14 hari' : '14 days'}</option>
                <option value={30}>{language === 'id' ? '30 hari' : '30 days'}</option>
                <option value={60}>{language === 'id' ? '60 hari' : '60 days'}</option>
                <option value={90}>{language === 'id' ? '90 hari' : '90 days'}</option>
              </select>
            </div>

            <div className="md:col-span-2 space-y-2">
              <label className={`block text-sm font-medium mb-2 ${
                theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
              }`}>
                {language === 'id' ? 'Catatan (opsional)' : 'Notes (optional)'}
              </label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleChange}
                rows={3}
                className={`w-full px-4 py-3 rounded-xl border-2 transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none ${
                  theme === 'dark'
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400 focus:bg-gray-600'
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 focus:bg-gray-50'
                } hover:shadow-md`}
                placeholder={language === 'id' ? 'Tambahkan catatan atau informasi tambahan...' : 'Add notes or additional information...'}
              />
            </div>
          </div>

          <div className={`flex justify-end space-x-4 pt-6 border-t ${
            theme === 'dark' ? 'border-gray-600' : 'border-gray-200'
          }`}>
            <button
              type="button"
              onClick={onClose}
              className={`px-6 py-3 rounded-xl border-2 font-medium transition-all duration-200 hover:scale-105 ${
                theme === 'dark'
                  ? 'border-gray-600 text-gray-300 hover:bg-gray-700 hover:border-gray-500'
                  : 'border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400'
              }`}
            >
              {language === 'id' ? 'Batal' : 'Cancel'}
            </button>
            <button
              type="submit"
              disabled={isUploading || isProcessing}
              className={`px-6 py-3 rounded-xl font-medium transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                isUploading || isProcessing
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-gradient-to-r from-blue-600 to-blue-700 text-white hover:scale-105 hover:shadow-lg hover:from-blue-700 hover:to-blue-800'
              }`}
            >
              <div className="flex items-center">
                {isUploading || isProcessing ? (
                  <div className="w-4 h-4 mr-2 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {isUploading
                  ? (language === 'id' ? 'Mengunggah...' : 'Uploading...')
                  : isProcessing
                  ? (language === 'id' ? 'Memproses...' : 'Processing...')
                  : (language === 'id' ? 'Simpan Dokumen' : 'Save Document')
                }
              </div>
            </button>
          </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default AddDocumentModal;