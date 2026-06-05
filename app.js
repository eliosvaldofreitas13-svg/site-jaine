/* ----------------------------------------------------
   APPLICATION LOGIC - BRIEFING PORTAL
   ---------------------------------------------------- */

// Application State
const state = {
    currentStep: 1,
    totalSteps: 5,
    formValues: {
        salonName: '',
        ownerName: '',
        whatsapp: '',
        instagram: '',
        schedule: '',
        services: [],
        bookingType: 'whatsapp',
        bookingLink: '',
        description: '',
        palette: 'Pastel Elegante (Rosa/Dourado)',
        fontStyle: 'Clássico & Elegante (Serif)',
        vibe: 'Luxo e Exclusividade',
        logoBase64: '',
        galleryBase64: [],
        references: ''
    }
};

// Developer Configuration
// Feel free to replace this with your own WhatsApp number (format: 5511999999999)
const DEVELOPER_WHATSAPP = ""; 

// DOM Elements
const screens = {
    welcome: document.getElementById('screen-welcome'),
    wizard: document.getElementById('screen-wizard'),
    success: document.getElementById('screen-success'),
    admin: document.getElementById('screen-admin')
};

const buttons = {
    start: document.getElementById('btn-start-briefing'),
    prev: document.getElementById('btn-prev-step'),
    next: document.getElementById('btn-next-step'),
    adminToggle: document.getElementById('btn-admin-toggle'),
    backToHome: document.getElementById('btn-back-to-home'),
    reopenWhatsapp: document.getElementById('btn-reopen-whatsapp'),
    redownload: document.getElementById('btn-redownload'),
    downloadZip: document.getElementById('btn-download-all-images')
};

const dom = {
    progressBar: document.getElementById('wizard-progress-bar'),
    stepIndicators: document.querySelectorAll('.step-indicator'),
    stepContents: document.querySelectorAll('.step-content'),
    form: document.getElementById('briefing-form')
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initAestheticsPickers();
    initFileUploads();
    initAdminImporter();
});

/* ----------------------------------------------------
   NAVIGATION & WIZARD FLOW
   ---------------------------------------------------- */

function initNavigation() {
    // Welcome -> Wizard
    buttons.start.addEventListener('click', () => {
        showScreen('wizard');
    });

    // Toggle Admin Panel
    buttons.adminToggle.addEventListener('click', () => {
        if (screens.admin.classList.contains('active')) {
            showScreen('welcome');
            buttons.adminToggle.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
                <span>Painel Admin</span>
            `;
        } else {
            showScreen('admin');
            buttons.adminToggle.innerHTML = `
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
                <span>Ir pro Início</span>
            `;
        }
    });

    // Back to Welcome from Admin
    buttons.backToHome.addEventListener('click', () => {
        showScreen('welcome');
        buttons.adminToggle.innerHTML = `
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            <span>Painel Admin</span>
        `;
    });

    // Step Stepper Navigation
    buttons.prev.addEventListener('click', () => {
        navigateStep(-1);
    });

    buttons.next.addEventListener('click', () => {
        if (state.currentStep === state.totalSteps) {
            submitBriefing();
        } else {
            if (validateStep(state.currentStep)) {
                navigateStep(1);
            }
        }
    });

    // Success Screen Actions
    buttons.reopenWhatsapp.addEventListener('click', () => {
        openWhatsappShare();
    });

    buttons.redownload.addEventListener('click', () => {
        downloadBriefingFile();
    });
}

function showScreen(screenId) {
    Object.keys(screens).forEach(id => {
        if (id === screenId) {
            screens[id].classList.add('active');
        } else {
            screens[id].classList.remove('active');
        }
    });
}

function navigateStep(direction) {
    state.currentStep += direction;
    updateStepUI();
}

function updateStepUI() {
    // Contents
    dom.stepContents.forEach(content => {
        const stepNum = parseInt(content.dataset.step);
        if (stepNum === state.currentStep) {
            content.classList.add('active');
        } else {
            content.classList.remove('active');
        }
    });

    // Step indicators
    dom.stepIndicators.forEach(indicator => {
        const stepNum = parseInt(indicator.dataset.step);
        if (stepNum === state.currentStep) {
            indicator.className = 'step-indicator active';
        } else if (stepNum < state.currentStep) {
            indicator.className = 'step-indicator completed';
        } else {
            indicator.className = 'step-indicator';
        }
    });

    // Progress bar
    const progressPercent = ((state.currentStep - 1) / (state.totalSteps - 1)) * 100;
    dom.progressBar.style.width = `${progressPercent}%`;

    // Button labels & disables
    buttons.prev.disabled = state.currentStep === 1;
    
    if (state.currentStep === state.totalSteps) {
        buttons.next.innerHTML = `
            <span>Gerar & Enviar</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
        `;
        // Prepare step 5 review data
        populateReviewData();
    } else {
        buttons.next.innerHTML = `
            <span>Avançar</span>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="19" y2="12"></line><polyline points="12 5 19 12 12 19"></polyline></svg>
        `;
    }
}

/* ----------------------------------------------------
   VALIDATION LOGIC
   ---------------------------------------------------- */

function validateStep(step) {
    let isValid = true;

    if (step === 1) {
        const inputs = [
            { id: 'salon-name', errorId: 'err-salon-name' },
            { id: 'owner-name', errorId: 'err-owner-name' },
            { id: 'owner-whatsapp', errorId: 'err-owner-whatsapp' }
        ];

        inputs.forEach(item => {
            const input = document.getElementById(item.id);
            const error = document.getElementById(item.errorId);
            if (!input.value.trim()) {
                input.classList.add('touched');
                error.style.display = 'block';
                isValid = false;
            } else {
                input.classList.remove('touched');
                error.style.display = 'none';
            }
        });
    } else if (step === 2) {
        const desc = document.getElementById('salon-description');
        const descErr = document.getElementById('err-salon-description');

        if (!desc.value.trim()) {
            desc.classList.add('touched');
            descErr.style.display = 'block';
            isValid = false;
        } else {
            desc.classList.remove('touched');
            descErr.style.display = 'none';
        }
    } else if (step === 4) {
        const galleryErr = document.getElementById('err-gallery');
        if (state.formValues.galleryBase64.length === 0) {
            galleryErr.style.display = 'block';
            isValid = false;
        } else {
            galleryErr.style.display = 'none';
        }
    }

    return isValid;
}

// Attach live validation on touch/change
document.querySelectorAll('input[required], textarea[required]').forEach(element => {
    element.addEventListener('blur', () => {
        element.classList.add('touched');
        const errorMsg = element.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('error-msg')) {
            errorMsg.style.display = element.value.trim() ? 'none' : 'block';
        }
    });
    element.addEventListener('input', () => {
        const errorMsg = element.nextElementSibling;
        if (errorMsg && errorMsg.classList.contains('error-msg') && element.value.trim()) {
            errorMsg.style.display = 'none';
            element.classList.remove('touched');
        }
    });
});

/* ----------------------------------------------------
   FORM INTERACTIVE CUSTOM PICKERS
   ---------------------------------------------------- */

function initAestheticsPickers() {
    // Color Palette Selection
    const paletteCards = document.querySelectorAll('.palette-card');
    paletteCards.forEach(card => {
        card.addEventListener('click', () => {
            paletteCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            state.formValues.palette = card.dataset.palette;
        });
    });

    // Font Style Selection
    const fontCards = document.querySelectorAll('.font-choice-card');
    fontCards.forEach(card => {
        card.addEventListener('click', () => {
            fontCards.forEach(c => c.classList.remove('active'));
            card.classList.add('active');
            const radio = card.querySelector('input[type="radio"]');
            radio.checked = true;
            state.formValues.fontStyle = card.dataset.font;
        });
    });
}

/* ----------------------------------------------------
   IMAGE RESIZING AND UPLOAD LOGIC
   ---------------------------------------------------- */

function initFileUploads() {
    setupDragDropZone('logo-dropzone', 'logo-file', false);
    setupDragDropZone('gallery-dropzone', 'gallery-files', true);
}

function setupDragDropZone(zoneId, inputId, isMultiple) {
    const zone = document.getElementById(zoneId);
    const input = document.getElementById(inputId);
    const previewContainer = zone.querySelector('.preview-container');

    // Drag-over highlights
    ['dragenter', 'dragover'].forEach(eventName => {
        zone.addEventListener(eventName, (e) => {
            e.preventDefault();
            zone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        zone.addEventListener(eventName, (e) => {
            e.preventDefault();
            zone.classList.remove('dragover');
        }, false);
    });

    // Handle Drop
    zone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        handleFiles(files, previewContainer, isMultiple);
    });

    // Handle Input File Dialog click
    input.addEventListener('change', (e) => {
        const files = e.target.files;
        handleFiles(files, previewContainer, isMultiple);
    });
}

async function handleFiles(files, previewContainer, isMultiple) {
    if (!isMultiple) {
        // Single File (Logo)
        const file = files[0];
        if (file && file.type.startsWith('image/')) {
            try {
                // Resize Logo to max 600px width/height to keep payload size reasonable
                const compressedBase64 = await compressImage(file, 600, 600, 0.85);
                state.formValues.logoBase64 = compressedBase64;
                renderSinglePreview(compressedBase64, previewContainer);
            } catch (error) {
                console.error("Erro ao processar imagem da logo: ", error);
            }
        }
    } else {
        // Multiple Files (Gallery)
        const filesArr = Array.from(files).filter(f => f.type.startsWith('image/'));
        
        // Soft-cap of 8 gallery photos
        const remainingSlots = 8 - state.formValues.galleryBase64.length;
        const processCount = Math.min(filesArr.length, remainingSlots);

        if (filesArr.length > remainingSlots) {
            alert(`Você pode enviar no máximo 8 fotos. Carregando as primeiras ${remainingSlots} selecionadas.`);
        }

        // Hide gallery error if uploading
        document.getElementById('err-gallery').style.display = 'none';

        for (let i = 0; i < processCount; i++) {
            try {
                // Compress Gallery photos to max 1000px width/height for payload optimization
                const compressedBase64 = await compressImage(filesArr[i], 1000, 1000, 0.7);
                state.formValues.galleryBase64.push(compressedBase64);
                renderGalleryPreview(compressedBase64, previewContainer, state.formValues.galleryBase64.length - 1);
            } catch (error) {
                console.error("Erro ao processar imagem da galeria: ", error);
            }
        }
    }
}

// Canvas Image Compressor
function compressImage(file, maxWidth, maxHeight, quality = 0.7) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = event => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                // Adjust aspect ratio bounds
                if (width > height) {
                    if (width > maxWidth) {
                        height = Math.round((height * maxWidth) / width);
                        width = maxWidth;
                    }
                } else {
                    if (height > maxHeight) {
                        width = Math.round((width * maxHeight) / height);
                        height = maxHeight;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);
                const dataUrl = canvas.toDataURL('image/jpeg', quality);
                resolve(dataUrl);
            };
            img.onerror = error => reject(error);
        };
        reader.onerror = error => reject(error);
    });
}

function renderSinglePreview(base64, container) {
    container.innerHTML = `
        <div class="preview-thumb">
            <img src="${base64}" alt="Visualização do Logotipo">
            <button type="button" class="remove-btn" onclick="removeLogo()">×</button>
        </div>
    `;
}

function renderGalleryPreview(base64, container, index) {
    const thumb = document.createElement('div');
    thumb.className = 'preview-thumb';
    thumb.dataset.index = index;
    thumb.innerHTML = `
        <img src="${base64}" alt="Foto Galeria ${index + 1}">
        <button type="button" class="remove-btn" onclick="removeGalleryImage(${index})">×</button>
    `;
    container.appendChild(thumb);
}

// Global functions for inline HTML event bindings
window.removeLogo = () => {
    state.formValues.logoBase64 = '';
    document.getElementById('logo-preview-container').innerHTML = '';
};

window.removeGalleryImage = (index) => {
    state.formValues.galleryBase64.splice(index, 1);
    
    // Rerender all thumbnails to update correct indices
    const container = document.getElementById('gallery-preview-container');
    container.innerHTML = '';
    state.formValues.galleryBase64.forEach((base64, i) => {
        renderGalleryPreview(base64, container, i);
    });
};

/* ----------------------------------------------------
   SUBMIT & BRIEFING CREATION
   ---------------------------------------------------- */

function populateReviewData() {
    // Save values from inputs
    state.formValues.salonName = document.getElementById('salon-name').value;
    state.formValues.ownerName = document.getElementById('owner-name').value;
    state.formValues.whatsapp = document.getElementById('owner-whatsapp').value;
    state.formValues.instagram = document.getElementById('salon-instagram').value;
    state.formValues.schedule = document.getElementById('salon-schedule').value;
    state.formValues.bookingLink = document.getElementById('booking-link').value;
    state.formValues.bookingType = document.getElementById('booking-type').value;
    state.formValues.description = document.getElementById('salon-description').value;
    state.formValues.vibe = document.getElementById('salon-vibe').value;
    state.formValues.references = document.getElementById('references').value;

    // Selected Services List
    const servicesChecked = [];
    document.querySelectorAll('input[name="services"]:checked').forEach(checkbox => {
        servicesChecked.push(checkbox.value);
    });
    state.formValues.services = servicesChecked;

    // Step 5 display boxes
    document.getElementById('rev-salon-name').textContent = state.formValues.salonName || '-';
    document.getElementById('rev-owner-name').textContent = state.formValues.ownerName || '-';
    document.getElementById('rev-owner-whatsapp').textContent = state.formValues.whatsapp || '-';
    document.getElementById('rev-services').textContent = state.formValues.services.join(', ') || 'Nenhum serviço selecionado';
    document.getElementById('rev-palette').textContent = state.formValues.palette;
    document.getElementById('rev-photos-count').textContent = `${state.formValues.galleryBase64.length} fotos anexadas`;
}

function submitBriefing() {
    // Generate file and trigger down
    downloadBriefingFile();
    
    // Switch to success screen
    showScreen('success');
    
    // Open Whatsapp
    setTimeout(() => {
        openWhatsappShare();
    }, 1200);
}

function downloadBriefingFile() {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(state.formValues, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    
    // Use customized file extension to make it easily recognizable
    downloadAnchor.setAttribute("download", `briefing_salao_${state.formValues.salonName.replace(/\s+/g, '_').toLowerCase()}.jaine`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
}

function openWhatsappShare() {
    const defaultDevNum = DEVELOPER_WHATSAPP || "5500000000000"; // Fallback placeholder
    const message = `Olá! Acabei de finalizar o preenchimento das preferências do site do meu salão (${state.formValues.salonName}).\n\nEstou te enviando em anexo por aqui o arquivo briefing_salao.jaine baixado (com todas as minhas escolhas de design e as fotos do salão compactadas).`;
    
    const waUrl = `https://api.whatsapp.com/send?phone=${defaultDevNum}&text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
}

/* ----------------------------------------------------
   ADMIN PANEL INTERACTIVE VIEWPORT
   ---------------------------------------------------- */

function initAdminImporter() {
    const importZone = document.getElementById('admin-import-zone');
    const importFile = document.getElementById('admin-import-file');

    // Drag-over highlights
    ['dragenter', 'dragover'].forEach(eventName => {
        importZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            importZone.classList.add('dragover');
        }, false);
    });

    ['dragleave', 'drop'].forEach(eventName => {
        importZone.addEventListener(eventName, (e) => {
            e.preventDefault();
            importZone.classList.remove('dragover');
        }, false);
    });

    // Handle Drop file
    importZone.addEventListener('drop', (e) => {
        const files = e.dataTransfer.files;
        if (files[0]) readBriefingFile(files[0]);
    });

    // Handle browse click
    importFile.addEventListener('change', (e) => {
        const files = e.target.files;
        if (files[0]) readBriefingFile(files[0]);
    });
}

function readBriefingFile(file) {
    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const data = JSON.parse(e.target.result);
            renderAdminDashboard(data);
        } catch (err) {
            alert("Erro ao ler o arquivo. Certifique-se de que é um arquivo .jaine ou .json válido do formulário.");
            console.error("Error reading JSON file:", err);
        }
    };
    reader.readAsText(file);
}

function renderAdminDashboard(data) {
    // Hide importer
    document.getElementById('admin-import-zone').style.display = 'none';
    
    // Show dashboard
    const dashView = document.getElementById('admin-dashboard-view');
    dashView.style.display = 'block';

    // Populate data
    document.getElementById('dash-salon-name').textContent = data.salonName || '-';
    document.getElementById('dash-owner-name').textContent = data.ownerName || '-';
    document.getElementById('dash-schedule').textContent = data.schedule || 'Não informado';
    document.getElementById('dash-palette-name').textContent = data.palette || '-';
    document.getElementById('dash-font-style').textContent = data.fontStyle || '-';
    document.getElementById('dash-vibe').textContent = data.vibe || '-';
    document.getElementById('dash-booking-type').textContent = data.bookingType || '-';
    document.getElementById('dash-description').textContent = data.description || '-';
    
    // References link card
    const refCard = document.getElementById('dash-references-card');
    const refText = document.getElementById('dash-references');
    if (data.references) {
        refCard.style.display = 'block';
        refText.textContent = data.references;
    } else {
        refCard.style.display = 'none';
    }

    // Dynamic Social Links
    const waLink = document.getElementById('dash-whatsapp-link');
    if (data.whatsapp) {
        // Clean whatsapp number
        const cleanNumber = data.whatsapp.replace(/\D/g, '');
        // Default Brazilian code if omitted
        const formattedNum = cleanNumber.length === 11 ? `55${cleanNumber}` : cleanNumber;
        waLink.href = `https://wa.me/${formattedNum}`;
        waLink.textContent = data.whatsapp;
    } else {
        waLink.href = '#';
        waLink.textContent = 'Não informado';
    }

    const instLink = document.getElementById('dash-instagram-link');
    if (data.instagram) {
        const cleanInst = data.instagram.replace('@', '');
        instLink.href = `https://instagram.com/${cleanInst}`;
        instLink.textContent = data.instagram;
    } else {
        instLink.href = '#';
        instLink.textContent = 'Não informado';
    }

    const bookLinkRow = document.getElementById('dash-booking-link-row');
    const bookLink = document.getElementById('dash-booking-link');
    if (data.bookingLink) {
        bookLinkRow.style.display = 'flex';
        bookLink.href = data.bookingLink;
        bookLink.textContent = data.bookingLink;
    } else {
        bookLinkRow.style.display = 'none';
    }

    // Swatches render
    const swatchesContainer = document.getElementById('dash-swatches');
    swatchesContainer.innerHTML = '';
    const presets = {
        'Pastel Elegante (Rosa/Dourado)': ['#F8D7DA', '#FCE8E6', '#D4AF37', '#4A3C31'],
        'Chic Escuro (Dark/Gold)': ['#1A1A1A', '#E2C799', '#F5EFE6', '#333333'],
        'Clean Nude': ['#EFEBE9', '#D7CCC8', '#5D4037', '#FBFBFB'],
        'Glam Pink (Vibrante)': ['#E91E63', '#F8BBD0', '#212121', '#FFFFFF']
    };
    
    const colors = presets[data.palette] || ['#FFF', '#FFF', '#FFF', '#FFF'];
    colors.forEach(hex => {
        const swatch = document.createElement('span');
        swatch.className = 'dash-swatch';
        swatch.style.backgroundColor = hex;
        swatch.title = hex;
        swatchesContainer.appendChild(swatch);
    });

    // Services chip cloud
    const servicesContainer = document.getElementById('dash-services-tags');
    servicesContainer.innerHTML = '';
    if (data.services && data.services.length > 0) {
        data.services.forEach(serv => {
            const badge = document.createElement('span');
            badge.className = 'tag-badge';
            badge.textContent = serv;
            servicesContainer.appendChild(badge);
        });
    } else {
        servicesContainer.innerHTML = '<span class="text-muted" style="font-size:0.85rem;">Nenhum serviço selecionado.</span>';
    }

    // Logo render
    const logoContainer = document.getElementById('dash-logo-preview');
    if (data.logoBase64) {
        logoContainer.innerHTML = `
            <img src="${data.logoBase64}" alt="Logo Cliente">
            <a href="${data.logoBase64}" download="logo_${data.salonName.toLowerCase().replace(/\s+/g, '_')}.jpg" class="btn-text" style="position: absolute; bottom: 5px; width: 90%; background: rgba(255,255,255,0.9); border-radius: 6px; font-size: 0.68rem; text-align: center; text-decoration: none;">Download Logo</a>
        `;
        logoContainer.style.position = 'relative';
    } else {
        logoContainer.innerHTML = '<span class="no-logo-text">Sem logo anexado</span>';
    }

    // Gallery render
    const photoGrid = document.getElementById('dash-photo-grid');
    photoGrid.innerHTML = '';
    if (data.galleryBase64 && data.galleryBase64.length > 0) {
        data.galleryBase64.forEach((base64, index) => {
            const ext = "jpg"; // Formatted by canvas
            const filename = `trabalho_${index + 1}.${ext}`;
            const card = document.createElement('div');
            card.className = 'admin-photo-card';
            card.innerHTML = `
                <img src="${base64}" alt="Foto ${index + 1}">
                <a href="${base64}" download="${filename}">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                    <span>Baixar</span>
                </a>
            `;
            photoGrid.appendChild(card);
        });
        buttons.downloadZip.style.display = 'inline-flex';
    } else {
        photoGrid.innerHTML = '<p class="text-muted" style="grid-column: 1/-1; font-size:0.85rem;">Nenhuma foto enviada.</p>';
        buttons.downloadZip.style.display = 'none';
    }

    // Zip Bulk Downloads Event Binding
    buttons.downloadZip.onclick = () => {
        if (!data.galleryBase64 || data.galleryBase64.length === 0) return;
        
        const zip = new JSZip();
        
        // Add logo if present
        if (data.logoBase64) {
            const logoData = data.logoBase64.split(',')[1];
            zip.file("logotipo.jpg", logoData, {base64: true});
        }
        
        // Add gallery photos
        data.galleryBase64.forEach((base64, idx) => {
            const photoData = base64.split(',')[1];
            zip.file(`foto_galeria_${idx + 1}.jpg`, photoData, {base64: true});
        });
        
        // Generate ZIP file
        zip.generateAsync({type:"blob"}).then((content) => {
            const zipAnchor = document.createElement('a');
            zipAnchor.href = URL.createObjectURL(content);
            zipAnchor.download = `arquivos_briefing_${data.salonName.replace(/\s+/g, '_').toLowerCase()}.zip`;
            document.body.appendChild(zipAnchor);
            zipAnchor.click();
            zipAnchor.remove();
        });
    };
}
