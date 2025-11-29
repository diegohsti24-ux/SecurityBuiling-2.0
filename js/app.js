document.addEventListener('DOMContentLoaded', () => {
    const downloadBtn = document.querySelector('.download-button');
    const qrPlaceholder = document.querySelector('.qr-placeholder');
    const form = document.getElementById('formRegistro');

    async function generateAndDownloadQR() {
        const nombre = document.getElementById('nombre-registro')?.value?.trim() || '';
        const apellidos = document.getElementById('apellidos-registro')?.value?.trim() || '';
        const area = document.getElementById('area-registro')?.value?.trim() || '';
        const payload = { nombre, apellidos, area };

        try {
            const resp = await fetch('/api/registro', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            const data = await resp.json();
            if (!resp.ok) {
                console.error('Error servidor:', data);
                alert('Error guardando en el servidor: ' + (data.error || 'error'));
                return;
            }

            const dataUrl = data.qr;
            if (qrPlaceholder) {
                qrPlaceholder.innerHTML = '';
                const img = document.createElement('img');
                img.src = dataUrl;
                img.alt = 'QR';
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
                qrPlaceholder.appendChild(img);
            }

            // Forzar descarga
            const a = document.createElement('a');
            a.href = dataUrl;
            const filenameBase = nombre ? nombre.replace(/\s+/g, '_') : 'qr';
            a.download = `${filenameBase}_${Date.now()}.png`;
            document.body.appendChild(a);
            a.click();
            a.remove();
        } catch (err) {
            console.error('Error contactando servidor:', err);
            alert('Error al contactar con el servidor. Revisa la consola.');
        }
    }

    if (downloadBtn) {
        downloadBtn.addEventListener('click', (e) => {
            e.preventDefault();
            generateAndDownloadQR();
        });
    }

    // Opcional: generar en tiempo real cuando cambian los campos
    if (form) {
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            // cuando el usuario pulsa 'AGREGAR EMPLEADO' no hacemos POST aquí; solo generamos QR
            generateAndDownloadQR();
        });
    }
});