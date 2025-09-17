// script.js
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const upload = document.getElementById('upload');
const downloadBtn = document.getElementById('downloadBtn');

let frameImg = new Image();
frameImg.src = 'frame.png';

let photoImg = null;
let photoX = 0;
let photoY = 0;
let photoScale = 1;

let isDragging = false;
let dragStartX = 0;
let dragStartY = 0;

frameImg.onload = () => {
  draw();
};

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  if (photoImg) {
    const w = photoImg.width * photoScale;
    const h = photoImg.height * photoScale;
    ctx.drawImage(photoImg, photoX, photoY, w, h);
  }
  ctx.drawImage(frameImg, 0, 0, canvas.width, canvas.height);
}

upload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    photoImg = new Image();
    photoImg.onload = () => {
      // Initialize position and scale to fit canvas
      const scaleX = canvas.width / photoImg.width;
      const scaleY = canvas.height / photoImg.height;
      photoScale = Math.max(scaleX, scaleY);
      photoX = (canvas.width - photoImg.width * photoScale) / 2;
      photoY = (canvas.height - photoImg.height * photoScale) / 2;
      draw();
      downloadBtn.disabled = false;
    };
    photoImg.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

canvas.addEventListener('mousedown', (e) => {
  if (!photoImg) return;
  isDragging = true;
  dragStartX = e.offsetX - photoX;
  dragStartY = e.offsetY - photoY;
});

canvas.addEventListener('mousemove', (e) => {
  if (isDragging) {
    photoX = e.offsetX - dragStartX;
    photoY = e.offsetY - dragStartY;
    draw();
  }
});

canvas.addEventListener('mouseup', () => {
  isDragging = false;
});

canvas.addEventListener('mouseleave', () => {
  isDragging = false;
});

// Touch events for mobile
canvas.addEventListener('touchstart', (e) => {
  if (!photoImg) return;
  if (e.touches.length === 1) {
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    isDragging = true;
    dragStartX = x - photoX;
    dragStartY = y - photoY;
  }
});

canvas.addEventListener('touchmove', (e) => {
  if (isDragging && e.touches.length === 1) {
    e.preventDefault();
    const touch = e.touches[0];
    const rect = canvas.getBoundingClientRect();
    const x = touch.clientX - rect.left;
    const y = touch.clientY - rect.top;
    photoX = x - dragStartX;
    photoY = y - dragStartY;
    draw();
  }
}, { passive: false });

canvas.addEventListener('touchend', () => {
  isDragging = false;
});

// Zoom with mouse wheel
canvas.addEventListener('wheel', (e) => {
  if (!photoImg) return;
  e.preventDefault();
  const scaleAmount = -e.deltaY * 0.001;
  const newScale = photoScale * (1 + scaleAmount);
  if (newScale < 0.1 || newScale > 10) return; // limit scale

  // Zoom relative to mouse position
  const rect = canvas.getBoundingClientRect();
  const mouseX = e.clientX - rect.left;
  const mouseY = e.clientY - rect.top;

  // Calculate new position to keep zoom centered on mouse
  photoX = mouseX - ((mouseX - photoX) * (newScale / photoScale));
  photoY = mouseY - ((mouseY - photoY) * (newScale / photoScale));
  photoScale = newScale;
  draw();
}, { passive: false });

downloadBtn.addEventListener('click', () => {
  const link = document.createElement('a');
  link.download = 'framed_profile.jpg';
  link.href = canvas.toDataURL('image/jpeg');
  link.click();
});
