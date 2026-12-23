# QR & Barcode Scanner (Variant 22)

- Детекція/візуалізація: Ultralytics YOLO (`yolov8n.pt`)
- Декодування (Colab/Gradio): OpenCV `QRCodeDetector` + `pyzbar`
- Браузерний клієнт (`web/`): `BarcodeDetector` + `@zxing/library` (камера та завантаження фото по HTTPS)
