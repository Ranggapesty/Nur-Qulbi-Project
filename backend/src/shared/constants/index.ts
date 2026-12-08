export const MESSAGES = {
  UNAUTHORIZED: "Authentication required",
  INVALID_CREDENTIALS: "Invalid username or password",
  PRODUCT_NOT_FOUND: "Product not found",
  GALLERY_NOT_FOUND: "Gallery item not found",
  CONTENT_NOT_FOUND: "Content not found",
  SLUG_CONFLICT: "A product with a similar name already exists",
  UPLOAD_INVALID_TYPE: "Only JPEG, PNG, or WebP images are allowed",
  UPLOAD_TOO_LARGE: "Image must be smaller than 5MB",
  RATE_LIMITED: "Too many attempts, please try again later",
} as const;
