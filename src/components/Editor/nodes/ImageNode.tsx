import React, { Suspense, useRef, useEffect, useState, memo } from "react";
import { useLexicalComposerContext } from "@lexical/react/LexicalComposerContext";
import { mergeRegister } from "@lexical/utils";
import {
  $createNodeSelection,
  $getNodeByKey,
  $getSelection,
  $isNodeSelection,
  $setSelection,
  DecoratorNode,
  CLICK_COMMAND,
  COMMAND_PRIORITY_LOW,
  KEY_BACKSPACE_COMMAND,
  KEY_DELETE_COMMAND,
  KEY_ENTER_COMMAND,
} from "lexical";

import type {
  DOMConversionMap,
  DOMConversionOutput,
  DOMExportOutput,
  EditorConfig,
  LexicalEditor,
  LexicalNode,
  NodeKey,
  SerializedLexicalNode,
  Spread,
} from "lexical";

export interface ImagePayload {
  altText: string;
  caption?: string;
  height?: number;
  key?: NodeKey;
  maxWidth?: number;
  showCaption?: boolean;
  src: string;
  width?: number;
  resizable?: boolean;
}

function convertImageElement(domNode: Node): null | DOMConversionOutput {
  if (domNode instanceof HTMLImageElement) {
    const { alt: altText, src, width, height } = domNode;
    const node = $createImageNode({ altText, height, src, width });
    return { node };
  }
  return null;
}

export type SerializedImageNode = Spread<
  {
    altText: string;
    caption?: string;
    height?: number;
    maxWidth?: number;
    showCaption?: boolean;
    src: string;
    width?: number;
    resizable?: boolean;
  },
  SerializedLexicalNode
>;

export class ImageNode extends DecoratorNode<React.JSX.Element> {
  __src: string;
  __altText: string;
  __width: "inherit" | number;
  __height: "inherit" | number;
  __maxWidth: number;
  __showCaption: boolean;
  __caption: string;
  __resizable: boolean;

  static getType(): string {
    return "image";
  }

  static clone(node: ImageNode): ImageNode {
    return new ImageNode(
      node.__src,
      node.__altText,
      node.__maxWidth,
      node.__width,
      node.__height,
      node.__showCaption,
      node.__caption,
      node.__resizable,
      node.__key
    );
  }

  static importJSON(serializedNode: SerializedImageNode): ImageNode {
    const {
      altText,
      height,
      width,
      maxWidth,
      caption,
      src,
      showCaption,
      resizable,
    } = serializedNode;
    const node = $createImageNode({
      altText,
      height,
      maxWidth,
      showCaption,
      src,
      width,
      resizable,
    });
    const nestedEditor = node.__caption;
    if (nestedEditor !== undefined) {
      node.setCaption(caption || "");
    }
    return node;
  }

  exportDOM(): DOMExportOutput {
    const element = document.createElement("img");
    element.setAttribute("src", this.__src);
    element.setAttribute("alt", this.__altText);
    element.setAttribute("width", this.__width.toString());
    element.setAttribute("height", this.__height.toString());
    return { element };
  }

  static importDOM(): DOMConversionMap | null {
    return {
      img: (_node: Node) => ({
        conversion: convertImageElement,
        priority: 0,
      }),
    };
  }

  constructor(
    src: string,
    altText: string,
    maxWidth: number,
    width?: "inherit" | number,
    height?: "inherit" | number,
    showCaption?: boolean,
    caption?: string,
    resizable?: boolean,
    key?: NodeKey
  ) {
    super(key);
    this.__src = src;
    this.__altText = altText;
    this.__maxWidth = maxWidth;
    this.__width = width || "inherit";
    this.__height = height || "inherit";
    this.__showCaption = showCaption || false;
    this.__caption = caption || "";
    this.__resizable = resizable !== false;
  }

  exportJSON(): SerializedImageNode {
    return {
      altText: this.getAltText(),
      caption: this.__caption,
      height: this.__height === "inherit" ? 0 : this.__height,
      maxWidth: this.__maxWidth,
      showCaption: this.__showCaption,
      src: this.getSrc(),
      type: "image",
      version: 1,
      width: this.__width === "inherit" ? 0 : this.__width,
      resizable: this.__resizable,
    };
  }

  setWidthAndHeight(
    width: "inherit" | number,
    height: "inherit" | number
  ): void {
    const writable = this.getWritable();
    writable.__width = width;
    writable.__height = height;
  }

  setShowCaption(showCaption: boolean): void {
    const writable = this.getWritable();
    writable.__showCaption = showCaption;
  }

  setCaption(caption: string): void {
    const writable = this.getWritable();
    writable.__caption = caption;
  }

  // View

  createDOM(config: EditorConfig): HTMLElement {
    const span = document.createElement("span");
    const theme = config.theme;
    const className = theme.image;
    if (className !== undefined) {
      span.className = className;
    }
    return span;
  }

  updateDOM(): false {
    return false;
  }

  getSrc(): string {
    return this.__src;
  }

  getAltText(): string {
    return this.__altText;
  }

  decorate(): React.JSX.Element {
    return (
      <Suspense fallback={null}>
        <ImageComponent
          src={this.__src}
          altText={this.__altText}
          width={this.__width}
          height={this.__height}
          maxWidth={this.__maxWidth}
          nodeKey={this.getKey()}
          showCaption={this.__showCaption}
          caption={this.__caption}
          resizable={this.__resizable}
        />
      </Suspense>
    );
  }
}

export function $createImageNode({
  altText,
  height,
  maxWidth = 500,
  caption,
  src,
  width,
  showCaption,
  resizable,
  key,
}: ImagePayload): ImageNode {
  return new ImageNode(
    src,
    altText,
    maxWidth,
    width,
    height,
    showCaption,
    caption,
    resizable,
    key
  );
}

export function $isImageNode(
  node: LexicalNode | null | undefined
): node is ImageNode {
  return node instanceof ImageNode;
}

// Image Component
interface ImageComponentProps {
  src: string;
  altText: string;
  nodeKey: NodeKey;
  width: "inherit" | number;
  height: "inherit" | number;
  maxWidth: number;
  resizable: boolean;
  showCaption: boolean;
  caption: string;
}

const ImageComponent = memo(
  ({
    src,
    altText,
    nodeKey,
    width,
    height,
    maxWidth,
    resizable,
    showCaption,
    caption,
  }: ImageComponentProps) => {
    const [isSelected, setSelected] = useState(false);
    const imageRef = useRef<HTMLImageElement>(null);
    const [editor] = useLexicalComposerContext();

    const onDelete = (payload: KeyboardEvent) => {
      const event: KeyboardEvent = payload;
      event.preventDefault();

      let shouldDelete = false;
      editor.getEditorState().read(() => {
        const selection = $getSelection();
        shouldDelete = isSelected && $isNodeSelection(selection);
      });

      if (shouldDelete) {
        editor.update(() => {
          const node = $getNodeByKey(nodeKey);
          if ($isImageNode(node)) {
            node.remove();
          }
        });
        return true;
      }
      return false;
    };

    const onEnter = (payload: KeyboardEvent) => {
      const event: KeyboardEvent = payload;
      event.preventDefault();

      let shouldShowCaption = false;
      editor.getEditorState().read(() => {
        const selection = $getSelection();
        shouldShowCaption = isSelected && $isNodeSelection(selection);
      });

      if (shouldShowCaption) {
        editor.update(() => {
          const node = $getNodeByKey(nodeKey);
          if ($isImageNode(node)) {
            node.setShowCaption(true);
          }
        });
        return true;
      }
      return false;
    };

    const onClick = (payload: MouseEvent) => {
      const event = payload;
      if (event.target === imageRef.current) {
        event.preventDefault();
        if (event.shiftKey) {
          setSelected(!isSelected);
        } else {
          setSelected(true);
          // Set focus to the image node
          editor.update(() => {
            const node = $getNodeByKey(nodeKey);
            if ($isImageNode(node)) {
              const nodeSelection = $createNodeSelection();
              nodeSelection.add(nodeKey);
              $setSelection(nodeSelection);
            }
          });
        }
        return true;
      }
      return false;
    };

    // Handle clicks outside the image to deselect
    useEffect(() => {
      const handleClickOutside = (event: MouseEvent) => {
        if (
          imageRef.current &&
          !imageRef.current.contains(event.target as Node)
        ) {
          setSelected(false);
        }
      };

      if (isSelected) {
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
          document.removeEventListener("mousedown", handleClickOutside);
        };
      }
    }, [isSelected]);

    useEffect(() => {
      const unregister = mergeRegister(
        editor.registerCommand(
          KEY_DELETE_COMMAND,
          onDelete,
          COMMAND_PRIORITY_LOW
        ),
        editor.registerCommand(
          KEY_BACKSPACE_COMMAND,
          onDelete,
          COMMAND_PRIORITY_LOW
        ),
        editor.registerCommand(
          KEY_ENTER_COMMAND,
          onEnter,
          COMMAND_PRIORITY_LOW
        ),
        editor.registerCommand(CLICK_COMMAND, onClick, COMMAND_PRIORITY_LOW)
      );
      return () => {
        unregister();
      };
    }, [editor, isSelected, nodeKey]);

    const onResizeEnd = (
      nextWidth: "inherit" | number,
      nextHeight: "inherit" | number
    ) => {
      editor.update(() => {
        const node = $getNodeByKey(nodeKey);
        if ($isImageNode(node)) {
          node.setWidthAndHeight(nextWidth, nextHeight);
        }
      });
    };

    const onResizeStart = () => {
      // Called when resize starts
    };

    // Determine draggable state safely without calling Lexical helpers outside context
    const draggable = isSelected;
    const isFocused = isSelected;

    return (
      <div className={`image-container ${isFocused ? "focused" : ""}`}>
        <div
          className="image-wrapper"
          style={{ maxWidth }}
        >
          <img
            className="editor-image"
            ref={imageRef}
            style={{
              height,
              maxWidth,
              width,
            }}
            src={src}
            alt={altText}
            onClick={(e) => {
              e.preventDefault();
              setSelected(true);
              editor.update(() => {
                const node = $getNodeByKey(nodeKey);
                if ($isImageNode(node)) {
                  const nodeSelection = $createNodeSelection();
                  nodeSelection.add(nodeKey);
                  $setSelection(nodeSelection);
                }
              });
            }}
            draggable={draggable}
          />
          {resizable && isSelected && isFocused && (
            <ImageResizer
              showCaption={showCaption}
              setShowCaption={(show: boolean) => {
                editor.update(() => {
                  const node = $getNodeByKey(nodeKey);
                  if ($isImageNode(node)) {
                    node.setShowCaption(show);
                  }
                });
              }}
              imageRef={imageRef}
              maxWidth={maxWidth}
              editor={editor}
              onResizeStart={onResizeStart}
              onResizeEnd={onResizeEnd}
            />
          )}
        </div>
        {showCaption && (
          <div className="image-caption">
            <input
              className="image-caption-input"
              placeholder="Add a caption..."
              defaultValue={caption}
              onChange={(e) => {
                editor.update(() => {
                  const node = $getNodeByKey(nodeKey);
                  if ($isImageNode(node)) {
                    node.setCaption(e.target.value);
                  }
                });
              }}
            />
          </div>
        )}
      </div>
    );
  }
);

ImageComponent.displayName = "ImageComponent";

// Image Resizer Component
interface ImageResizerProps {
  onResizeStart: () => void;
  onResizeEnd: (width: number | "inherit", height: number | "inherit") => void;
  imageRef: React.RefObject<HTMLImageElement | null>;
  maxWidth: number;
  editor: LexicalEditor;
  showCaption: boolean;
  setShowCaption: (show: boolean) => void;
}

function ImageResizer({
  onResizeStart,
  onResizeEnd,
  imageRef,
  maxWidth,
  showCaption,
  setShowCaption,
}: ImageResizerProps) {
  const controlWrapperRef = useRef<HTMLDivElement>(null);
  const positioningRef = useRef<{
    currentHeight: "inherit" | number;
    currentWidth: "inherit" | number;
    direction: number;
    isResizing: boolean;
    ratio: number;
    startHeight: number;
    startWidth: number;
    startX: number;
    startY: number;
  }>({
    currentHeight: 0,
    currentWidth: 0,
    direction: 0,
    isResizing: false,
    ratio: 0,
    startHeight: 0,
    startWidth: 0,
    startX: 0,
    startY: 0,
  });

  // Find max width, accounting for editor padding.
  const maxWidthContainer = maxWidth;
  const maxHeightContainer = maxWidth;

  const minWidth = 100;
  const minHeight = 100;

  const setStartCursor = (direction: number) => {
    const aN = document.body;
    if (aN !== null) {
      let cursor = "default";
      switch (direction) {
        case 1: // N
        case 5: // S
          cursor = "ns-resize";
          break;
        case 2: // NE
        case 6: // SW
          cursor = "nesw-resize";
          break;
        case 3: // E
        case 7: // W
          cursor = "ew-resize";
          break;
        case 4: // SE
        case 8: // NW
          cursor = "nwse-resize";
          break;
      }
      aN.style.setProperty("cursor", cursor, "important");
    }
  };

  const setEndCursor = () => {
    const aN = document.body;
    if (aN !== null) {
      aN.style.setProperty("cursor", "default");
    }
  };

  const handlePointerDown = (
    event: React.PointerEvent<HTMLElement>,
    direction: number
  ) => {
    if (!imageRef.current) {
      return;
    }

    const image = imageRef.current;
    const controlWrapper = controlWrapperRef.current;

    if (controlWrapper !== null) {
      controlWrapper.style.setProperty("pointer-events", "none");
    }

    image.style.setProperty("user-select", "none");

    onResizeStart();

    positioningRef.current.isResizing = true;
    positioningRef.current.direction = direction;

    const { width, height } = image.getBoundingClientRect();
    positioningRef.current.currentWidth = width;
    positioningRef.current.currentHeight = height;
    positioningRef.current.startWidth = width;
    positioningRef.current.startHeight = height;
    positioningRef.current.ratio = width / height;
    positioningRef.current.startX = event.clientX;
    positioningRef.current.startY = event.clientY;

    setStartCursor(direction);

    document.addEventListener("pointermove", handlePointerMove);
    document.addEventListener("pointerup", handlePointerUp);

    event.preventDefault();
  };

  const handlePointerMove = (event: PointerEvent) => {
    const image = imageRef.current;
    const positioning = positioningRef.current;

    if (image !== null && positioning.isResizing) {
      const xChange = event.clientX - positioning.startX;
      const yChange = event.clientY - positioning.startY;

      let nextWidth = positioning.startWidth;
      let nextHeight = positioning.startHeight;

      // Handle different resize directions properly
      switch (positioning.direction) {
        case 1: // N (top center)
          nextHeight = positioning.startHeight - yChange;
          nextWidth = nextHeight * positioning.ratio;
          break;
        case 2: // NE (top right)
          nextWidth = positioning.startWidth + xChange;
          nextHeight = positioning.startHeight - yChange;
          // Use the smaller change to maintain aspect ratio
          const ratio1 = nextWidth / positioning.startWidth;
          const ratio2 = positioning.startHeight / nextHeight;
          const ratio = Math.min(ratio1, ratio2);
          nextWidth = positioning.startWidth * ratio;
          nextHeight = positioning.startHeight * ratio;
          break;
        case 3: // E (right center)
          nextWidth = positioning.startWidth + xChange;
          nextHeight = nextWidth / positioning.ratio;
          break;
        case 4: // SE (bottom right)
          nextWidth = positioning.startWidth + xChange;
          nextHeight = positioning.startHeight + yChange;
          // Use the smaller change to maintain aspect ratio
          const ratio3 = nextWidth / positioning.startWidth;
          const ratio4 = nextHeight / positioning.startHeight;
          const ratio5 = Math.min(ratio3, ratio4);
          nextWidth = positioning.startWidth * ratio5;
          nextHeight = positioning.startHeight * ratio5;
          break;
        case 5: // S (bottom center)
          nextHeight = positioning.startHeight + yChange;
          nextWidth = nextHeight * positioning.ratio;
          break;
        case 6: // SW (bottom left)
          nextWidth = positioning.startWidth - xChange;
          nextHeight = positioning.startHeight + yChange;
          // Use the smaller change to maintain aspect ratio
          const ratio6 = nextWidth / positioning.startWidth;
          const ratio7 = nextHeight / positioning.startHeight;
          const ratio8 = Math.min(ratio6, ratio7);
          nextWidth = positioning.startWidth * ratio8;
          nextHeight = positioning.startHeight * ratio8;
          break;
        case 7: // W (left center)
          nextWidth = positioning.startWidth - xChange;
          nextHeight = nextWidth / positioning.ratio;
          break;
        case 8: // NW (top left)
          nextWidth = positioning.startWidth - xChange;
          nextHeight = positioning.startHeight - yChange;
          // Use the smaller change to maintain aspect ratio
          const ratio9 = nextWidth / positioning.startWidth;
          const ratio10 = positioning.startHeight / nextHeight;
          const ratio11 = Math.min(ratio9, ratio10);
          nextWidth = positioning.startWidth * ratio11;
          nextHeight = positioning.startHeight * ratio11;
          break;
      }

      if (nextWidth > maxWidthContainer) {
        nextWidth = maxWidthContainer;
        nextHeight = nextWidth / positioning.ratio;
      }

      if (nextHeight > maxHeightContainer) {
        nextHeight = maxHeightContainer;
        nextWidth = nextHeight * positioning.ratio;
      }

      if (nextWidth < minWidth) {
        nextWidth = minWidth;
        nextHeight = nextWidth / positioning.ratio;
      }

      if (nextHeight < minHeight) {
        nextHeight = minHeight;
        nextWidth = nextHeight * positioning.ratio;
      }

      positioning.currentHeight = nextHeight;
      positioning.currentWidth = nextWidth;

      image.style.width = `${nextWidth}px`;
      image.style.height = `${nextHeight}px`;
    }
  };

  const handlePointerUp = () => {
    const image = imageRef.current;
    const positioning = positioningRef.current;
    const controlWrapper = controlWrapperRef.current;
    if (image !== null && controlWrapper !== null && positioning.isResizing) {
      const width = positioning.currentWidth;
      const height = positioning.currentHeight;
      positioning.startWidth = 0;
      positioning.startHeight = 0;
      positioning.ratio = 0;
      positioning.startX = 0;
      positioning.startY = 0;
      positioning.currentWidth = 0;
      positioning.currentHeight = 0;
      positioning.isResizing = false;

      controlWrapper.style.setProperty("pointer-events", "auto");
      image.style.setProperty("user-select", "default");
      setEndCursor();

      onResizeEnd(width, height);

      document.removeEventListener("pointermove", handlePointerMove);
      document.removeEventListener("pointerup", handlePointerUp);
    }
  };

  return (
    <div
      ref={controlWrapperRef}
      className="image-control-wrapper"
    >
      <button
        className="image-resizer image-resizer-n"
        onPointerDown={(event) => {
          handlePointerDown(event, 1);
        }}
      />
      <button
        className="image-resizer image-resizer-ne"
        onPointerDown={(event) => {
          handlePointerDown(event, 2);
        }}
      />
      <button
        className="image-resizer image-resizer-e"
        onPointerDown={(event) => {
          handlePointerDown(event, 3);
        }}
      />
      <button
        className="image-resizer image-resizer-se"
        onPointerDown={(event) => {
          handlePointerDown(event, 4);
        }}
      />
      <button
        className="image-resizer image-resizer-s"
        onPointerDown={(event) => {
          handlePointerDown(event, 5);
        }}
      />
      <button
        className="image-resizer image-resizer-sw"
        onPointerDown={(event) => {
          handlePointerDown(event, 6);
        }}
      />
      <button
        className="image-resizer image-resizer-w"
        onPointerDown={(event) => {
          handlePointerDown(event, 7);
        }}
      />
      <button
        className="image-resizer image-resizer-nw"
        onPointerDown={(event) => {
          handlePointerDown(event, 8);
        }}
      />
      <div className="image-resizer-controls">
        <button
          className="image-caption-button"
          onClick={() => setShowCaption(!showCaption)}
        >
          {showCaption ? "Hide Caption" : "Add Caption"}
        </button>
      </div>
    </div>
  );
}
