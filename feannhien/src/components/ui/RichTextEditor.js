'use client';

import dynamic from 'next/dynamic';
import { useMemo, useRef, useState, useCallback, useEffect } from 'react';
import 'react-quill-new/dist/quill.snow.css';
import Modal from './Modal';
import Button from './Button';
import Input from './Input';
import Select from './Select';
import Textarea from './Textarea';
import { mediaAPI } from '@/lib/api';
import { Upload, X, Check } from 'lucide-react';
import toast from 'react-hot-toast';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

// Dynamic import to avoid SSR issues
const ReactQuill = dynamic(() => import('react-quill-new'), {
  ssr: false,
  loading: () => (
    <div className="h-64 bg-gray-50 rounded-lg animate-pulse flex items-center justify-center">
      <span className="text-gray-400">Đang tải trình soạn thảo...</span>
    </div>
  ),
});

export default function RichTextEditor({
  value,
  onChange,
  placeholder = 'Nhập nội dung...',
  className = '',
  label,
  error,
}) {
  const quillRef = useRef(null);
  const [mediaModal, setMediaModal] = useState(false);
  const [mediaList, setMediaList] = useState([]);
  const [loadingMedia, setLoadingMedia] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [imageSettings, setImageSettings] = useState({
    alt: '',
    align: 'none',
    width: '',
    caption: ''
  });
  const fileInputRef = useRef(null);

  // Fetch media when modal opens
  const fetchMedia = useCallback(async () => {
    try {
      setLoadingMedia(true);
      const response = await mediaAPI.getList({ limit: 50 });
      
      // Backend structure: { success: true, data: { data: [...], meta: {...} } }
      const mediaData = response.data?.data?.data || response.data?.data || [];
      setMediaList(mediaData);
    } catch (error) {
      console.error('Media fetch error:', error);
      toast.error('Không thể tải thư viện ảnh: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoadingMedia(false);
    }
  }, []);

  const handleOpenMediaModal = useCallback(() => {
    setMediaModal(true);
    setSelectedMedia(null);
    setImageSettings({ alt: '', align: 'none', width: '', caption: '' });
    fetchMedia();
  }, [fetchMedia]);

  const handleInsertImage = () => {
    if (!selectedMedia) return;
    
    // Clean URL construction
    const mediaPath = selectedMedia.url || selectedMedia.path;
    const imageUrl = mediaPath.startsWith('http') ? mediaPath : `${API_URL}${mediaPath}`;
    const quill = quillRef.current?.getEditor();
    if (quill) {
      const range = quill.getSelection(true);
      
      // Create image HTML with settings
      let imageHtml = `<img src="${imageUrl}"`;
      
      if (imageSettings.alt) {
        imageHtml += ` alt="${imageSettings.alt}"`;
      }
      
      if (imageSettings.width) {
        imageHtml += ` width="${imageSettings.width}"`;
      }
      
      // Add alignment styles
      let style = '';
      if (imageSettings.align === 'center') {
        style = 'display: block; margin: 0 auto;';
      } else if (imageSettings.align === 'right') {
        style = 'float: right; margin-left: 10px;';
      } else if (imageSettings.align === 'left') {
        style = 'float: left; margin-right: 10px;';
      }
      
      if (style) {
        imageHtml += ` style="${style}"`;
      }
      
      imageHtml += '>';
      
      // Add caption if provided
      if (imageSettings.caption) {
        imageHtml = `<figure>${imageHtml}<figcaption style="text-align: center; font-style: italic; margin-top: 5px;">${imageSettings.caption}</figcaption></figure>`;
      }
      
      // Insert HTML instead of just image embed
      quill.clipboard.dangerouslyPasteHTML(range.index, imageHtml);
      quill.setSelection(range.index + 1);
    }
    setMediaModal(false);
    setSelectedMedia(null);
    setImageSettings({ alt: '', align: 'none', width: '', caption: '' });
  };

  const handleUploadNew = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    try {
      const response = await mediaAPI.upload(formData);
      const newMedia = response.data.data;
      setMediaList((prev) => [newMedia, ...prev]);
      setSelectedMedia(newMedia);
      toast.success('Upload thành công');
    } catch (error) {
      toast.error('Upload thất bại');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const modules = useMemo(
    () => ({
      toolbar: {
        container: [
          [{ header: [1, 2, 3, 4, 5, 6, false] }],
          [{ font: [] }],
          [{ size: ['small', false, 'large', 'huge'] }],
          ['bold', 'italic', 'underline', 'strike'],
          [{ color: [] }, { background: [] }],
          [{ script: 'sub' }, { script: 'super' }],
          [{ list: 'ordered' }, { list: 'bullet' }],
          [{ indent: '-1' }, { indent: '+1' }],
          [{ direction: 'rtl' }],
          [{ align: [] }],
          ['blockquote', 'code-block'],
          ['link', 'image', 'video'],
          ['clean'],
        ],
        handlers: {
          image: handleOpenMediaModal,
        },
      },
      clipboard: {
        matchVisual: false,
      },
    }),
    [handleOpenMediaModal]
  );


  const formats = [
    'header',
    'font',
    'size',
    'bold',
    'italic',
    'underline',
    'strike',
    'color',
    'background',
    'script',
    'list',
    'indent',
    'direction',
    'align',
    'blockquote',
    'code-block',
    'link',
    'image',
    'video',
  ];

  return (
    <div className={className}>
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1.5">
          {label}
        </label>
      )}
      <div className={`rich-text-editor ${error ? 'border-red-500' : ''}`}>
        <ReactQuill
          ref={quillRef}
          theme="snow"
          value={value}
          onChange={onChange}
          modules={modules}
          formats={formats}
          placeholder={placeholder}
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}

      {/* Media Library Modal */}
      <Modal
        isOpen={mediaModal}
        onClose={() => setMediaModal(false)}
        title="Chọn ảnh từ thư viện"
        size="lg"
      >
        <div className="p-4">
          {/* Upload button */}
          <div className="flex items-center gap-4 mb-4">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleUploadNew}
              className="hidden"
            />
            <Button
              type="button"
              variant="secondary"
              onClick={() => fileInputRef.current?.click()}
              loading={uploading}
            >
              <Upload className="w-4 h-4" />
              Upload ảnh mới
            </Button>
          </div>

          {/* Media grid */}
          {loadingMedia ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
            </div>
          ) : mediaList.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              Chưa có ảnh nào trong thư viện
            </div>
          ) : (
            <div className="grid grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 max-h-80 overflow-y-auto">
              {mediaList.map((media) => (
                <button
                  key={media.id}
                  type="button"
                  onClick={() => setSelectedMedia(media)}
                  className={`relative aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                    selectedMedia?.id === media.id
                      ? 'border-blue-500 ring-2 ring-blue-200'
                      : 'border-transparent hover:border-gray-300'
                  }`}
                >
                  <img
                    src={`${API_URL}${media.thumbnails?.small || media.url || media.path}`}
                    alt={media.alt_text || media.original_name}
                    className="w-full h-full object-cover"
                  />
                  {selectedMedia?.id === media.id && (
                    <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                      <Check className="w-6 h-6 text-blue-600" />
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {/* Image Settings */}
          {selectedMedia && (
            <div className="mt-4 pt-4 border-t space-y-4">
              <h3 className="font-medium text-gray-900">Cài đặt ảnh</h3>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Alt text"
                  value={imageSettings.alt}
                  onChange={(e) => setImageSettings(prev => ({ ...prev, alt: e.target.value }))}
                  placeholder="Mô tả ảnh..."
                />
                <Select
                  label="Căn chỉnh"
                  value={imageSettings.align}
                  onChange={(e) => setImageSettings(prev => ({ ...prev, align: e.target.value }))}
                  options={[
                    { value: 'none', label: 'Không' },
                    { value: 'left', label: 'Trái' },
                    { value: 'center', label: 'Giữa' },
                    { value: 'right', label: 'Phải' }
                  ]}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <Input
                  label="Chiều rộng (px)"
                  value={imageSettings.width}
                  onChange={(e) => setImageSettings(prev => ({ ...prev, width: e.target.value }))}
                  placeholder="Ví dụ: 300"
                  type="number"
                />
                <Input
                  label="Chú thích"
                  value={imageSettings.caption}
                  onChange={(e) => setImageSettings(prev => ({ ...prev, caption: e.target.value }))}
                  placeholder="Chú thích ảnh..."
                />
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-4 pt-4 border-t">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setMediaModal(false)}
            >
              Hủy
            </Button>
            <Button
              type="button"
              onClick={handleInsertImage}
              disabled={!selectedMedia}
            >
              Chèn ảnh
            </Button>
          </div>
        </div>
      </Modal>

      <style jsx global>{`
        .rich-text-editor .ql-container {
          min-height: 300px;
          font-size: 16px;
          font-family: inherit;
        }
        .rich-text-editor .ql-editor {
          min-height: 300px;
        }
        .rich-text-editor .ql-toolbar {
          border-top-left-radius: 0.5rem;
          border-top-right-radius: 0.5rem;
          background: #f9fafb;
        }
        .rich-text-editor .ql-container {
          border-bottom-left-radius: 0.5rem;
          border-bottom-right-radius: 0.5rem;
        }
        .rich-text-editor .ql-editor.ql-blank::before {
          color: #9ca3af;
          font-style: normal;
        }
      `}</style>
    </div>
  );
}
