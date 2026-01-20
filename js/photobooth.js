/* Photobooth Logic */
document.addEventListener('DOMContentLoaded', () => {
    const video = document.getElementById('camera-stream');
    const captureBtn = document.getElementById('capture-btn');
    const downloadBtn = document.getElementById('download-btn');
    const snapshotGallery = document.getElementById('snapshot-gallery');

    let stream = null;

    // Initialize Camera
    async function initCamera() {
        try {
            stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
            video.srcObject = stream;
            captureBtn.disabled = false;
            console.log("Camera initialized");
        } catch (err) {
            console.error("Camera access denied:", err);
            alert("Please allow camera access to use the Rift Photobooth.");
        }
    }

    if (video) {
        initCamera();
    }

    // Capture Snapshot
    if (captureBtn) {
        captureBtn.addEventListener('click', () => {
            const canvas = document.createElement('canvas');
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');

            // Apply "Rift" filter in canvas for the saved image
            ctx.filter = 'saturate(0.2) contrast(1.5) brightness(0.8) sepia(0.3) hue-rotate(-30deg)';
            ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

            const dataUrl = canvas.toDataURL('image/png');

            // Add to gallery
            const img = document.createElement('img');
            img.src = dataUrl;
            img.className = 'snapshot-item';

            // Allow clicking on thumbnail to download/view
            img.addEventListener('click', () => {
                const link = document.createElement('a');
                link.href = dataUrl;
                link.download = `dhruva_rift_${Date.now()}.png`;
                link.click();
            });

            if (snapshotGallery.firstChild) {
                snapshotGallery.insertBefore(img, snapshotGallery.firstChild);
            } else {
                snapshotGallery.appendChild(img);
            }

            // Flash effect
            const overlay = document.getElementById('lightning-overlay');
            if (overlay) {
                overlay.style.backgroundColor = 'rgba(255, 255, 255, 0.8)';
                overlay.style.transition = 'none';
                setTimeout(() => {
                    overlay.style.transition = 'background-color 0.5s ease-out';
                    overlay.style.backgroundColor = 'rgba(220, 20, 60, 0)';
                }, 50);
            }
        });
    }
});
