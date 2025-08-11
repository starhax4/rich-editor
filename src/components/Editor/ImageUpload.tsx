import React, { useState, useRef, useEffect } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { INSERT_IMAGE_COMMAND } from "./plugins/ImagePlugin";
import {
  IMAGE_CONSTRAINTS,
  SUPPORTED_IMAGE_FORMATS,
  FILE_LIMITS,
} from "../../constants/editor";

interface ImageUploadProps {
  onClose: () => void;
}

export function ImageUpload({ onClose }: ImageUploadProps) {
  const [editor] = useLexicalComposerContext();
  const [isLoading, setIsLoading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [activeTab, setActiveTab] = useState<"upload" | "url">("upload");
  const [imageUrl, setImageUrl] = useState("");
  const [altText, setAltText] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());

  // Cleanup object URLs on unmount
  useEffect(() => {
    return () => {
      objectUrlsRef.current.forEach((url) => {
        URL.revokeObjectURL(url);
      });
      objectUrlsRef.current.clear();
    };
  }, []);

  const handleFiles = async (files: FileList) => {
    const file = files[0];
    if (!file || !SUPPORTED_IMAGE_FORMATS.includes(file.type as any)) {
      alert(
        `Please select a valid image file. Supported formats: ${SUPPORTED_IMAGE_FORMATS.join(
          ", "
        )
          .replace(/image\//g, "")
          .toUpperCase()}`
      );
      return;
    }

    if (file.size > FILE_LIMITS.MAX_IMAGE_SIZE) {
      alert(
        `File size too large. Maximum size is ${
          FILE_LIMITS.MAX_IMAGE_SIZE / (1024 * 1024)
        }MB`
      );
      return;
    }

    setIsLoading(true);
    try {
      // Create object URL for the image
      const src = URL.createObjectURL(file);
      objectUrlsRef.current.add(src); // Track for cleanup

      // Get image dimensions
      const img = new Image();
      img.onload = () => {
        editor.dispatchCommand(INSERT_IMAGE_COMMAND, {
          src,
          altText: altText || file.name,
          width:
            img.width > IMAGE_CONSTRAINTS.MAX_WIDTH
              ? IMAGE_CONSTRAINTS.MAX_WIDTH
              : img.width,
          height:
            img.height > IMAGE_CONSTRAINTS.MAX_HEIGHT
              ? IMAGE_CONSTRAINTS.MAX_HEIGHT
              : img.height,
        });
        onClose();
      };
      img.onerror = () => {
        // Cleanup on error
        URL.revokeObjectURL(src);
        objectUrlsRef.current.delete(src);
        alert("Failed to load image");
        setIsLoading(false);
      };
      img.src = src;
    } catch (error) {
      console.error("Error uploading image:", error);
      alert("Failed to upload image");
      setIsLoading(false);
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(e.dataTransfer.files);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFiles(e.target.files);
    }
  };

  const handleUrlSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageUrl) return;

    setIsLoading(true);
    const img = new Image();
    img.onload = () => {
      editor.dispatchCommand(INSERT_IMAGE_COMMAND, {
        src: imageUrl,
        altText: altText || "Image",
        width:
          img.width > IMAGE_CONSTRAINTS.MAX_WIDTH
            ? IMAGE_CONSTRAINTS.MAX_WIDTH
            : img.width,
        height:
          img.height > IMAGE_CONSTRAINTS.MAX_HEIGHT
            ? IMAGE_CONSTRAINTS.MAX_HEIGHT
            : img.height,
      });
      onClose();
    };
    img.onerror = () => {
      alert("Failed to load image from URL");
      setIsLoading(false);
    };
    img.src = imageUrl;
  };

  return (
    <div className="image-upload-modal">
      <div
        className="image-upload-overlay"
        onClick={onClose}
      />
      <div className="image-upload-content">
        <div className="image-upload-header">
          <h3>Insert Image</h3>
          <button
            className="image-upload-close"
            onClick={onClose}
          >
            ×
          </button>
        </div>

        <div className="image-upload-tabs">
          <button
            className={`tab ${activeTab === "upload" ? "active" : ""}`}
            onClick={() => setActiveTab("upload")}
          >
            Upload
          </button>
          <button
            className={`tab ${activeTab === "url" ? "active" : ""}`}
            onClick={() => setActiveTab("url")}
          >
            URL
          </button>
        </div>

        <div className="image-upload-body">
          {activeTab === "upload" ? (
            <div
              className={`upload-area ${dragActive ? "drag-active" : ""}`}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileInput}
                style={{ display: "none" }}
              />
              <div className="upload-area-content">
                <div className="upload-icon">📷</div>
                <p>Drop an image here or click to browse</p>
                <span className="upload-formats">
                  Supports: JPG, PNG, GIF, WebP
                </span>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUrlSubmit}>
              <div className="form-group">
                <label htmlFor="imageUrl">Image URL</label>
                <input
                  id="imageUrl"
                  type="url"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://example.com/image.jpg"
                  required
                />
              </div>
              <button
                type="submit"
                disabled={!imageUrl || isLoading}
                className="btn-primary"
              >
                {isLoading ? "Loading..." : "Insert Image"}
              </button>
            </form>
          )}

          <div className="form-group">
            <label htmlFor="altText">Alt Text (optional)</label>
            <input
              id="altText"
              type="text"
              value={altText}
              onChange={(e) => setAltText(e.target.value)}
              placeholder="Describe this image..."
            />
          </div>
        </div>

        {isLoading && (
          <div className="loading-overlay">
            <div className="loading-spinner">Loading...</div>
          </div>
        )}
      </div>
    </div>
  );
}
