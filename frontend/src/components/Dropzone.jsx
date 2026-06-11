import { useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import { Upload, FileImage, X } from 'lucide-react'

export default function Dropzone({ onFile, preview, accept, label = 'Drop image here', hint }) {
  const onDrop = useCallback(files => { if (files[0]) onFile(files[0]) }, [onFile])
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop, accept: accept || { 'image/*': ['.jpg','.jpeg','.png','.tif','.tiff','.bmp'] }, maxFiles: 1
  })

  return (
    <div className="w-full">
      <div {...getRootProps()}
        className={`relative border-2 border-dashed rounded-xl min-h-[200px] flex items-center justify-center
          cursor-pointer transition-all duration-200
          ${isDragActive ? 'drag-active' : preview
            ? 'border-rv-border bg-rv-bg'
            : 'border-rv-border/50 hover:border-rv-accent/50 hover:bg-rv-panel/30 bg-rv-bg/50'}`}>
        <input {...getInputProps()} />

        {preview ? (
          <div className="relative w-full">
            <img src={preview} alt="preview"
              className="w-full max-h-72 object-contain rounded-lg p-2" />
            <div className="img-tag left-3 bg-black/80 border border-white/10 text-green-400">
              LOADED
            </div>
            <button onClick={e => { e.stopPropagation(); onFile(null) }}
              className="absolute top-3 right-3 w-7 h-7 rounded-full bg-black/80
                hover:bg-red-900/80 flex items-center justify-center transition-colors z-10">
              <X className="w-3.5 h-3.5 text-white" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-4 py-10 px-6 text-center pointer-events-none">
            <div className={`w-16 h-16 rounded-2xl border flex items-center justify-center transition-colors
              ${isDragActive ? 'border-rv-accent bg-blue-900/20' : 'border-rv-border bg-rv-panel'}`}>
              {isDragActive ? <FileImage className="w-8 h-8 text-rv-accent" />
                            : <Upload className="w-8 h-8 text-rv-muted" />}
            </div>
            <div>
              <p className="text-sm font-medium text-rv-text">{isDragActive ? 'Release to upload' : label}</p>
              <p className="text-xs text-rv-muted mt-1">{hint || 'Drag & drop or click to browse'}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
