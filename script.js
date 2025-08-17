/**
 * SVG转PNG转换器的主要功能实现
 */

// 初始化变量
const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');
const previewArea = document.getElementById('previewArea');
const downloadBtn = document.getElementById('downloadBtn');

// 支持的图标尺寸
const ICON_SIZES = [16, 32, 48, 128];

/**
 * 初始化事件监听
 */
function initializeEventListeners() {
    // 点击上传区域触发文件选择
    uploadArea.addEventListener('click', () => fileInput.click());

    // 处理文件拖放
    uploadArea.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#007AFF';
    });

    uploadArea.addEventListener('dragleave', (e) => {
        e.preventDefault();
        uploadArea.style.borderColor = '#DEDEDE';
    });

    uploadArea.addEventListener('drop', handleFileDrop);
    fileInput.addEventListener('change', handleFileSelect);
    downloadBtn.addEventListener('click', downloadIcons);
}

/**
 * 处理文件拖放
 */
function handleFileDrop(e) {
    e.preventDefault();
    uploadArea.style.borderColor = '#DEDEDE';
    
    const file = e.dataTransfer.files[0];
    if (file && file.type === 'image/svg+xml') {
        processFile(file);
    } else {
        alert('请上传SVG文件');
    }
}

/**
 * 处理文件选择
 */
function handleFileSelect(e) {
    const file = e.target.files[0];
    if (file && file.type === 'image/svg+xml') {
        processFile(file);
    }
}

/**
 * 处理SVG文件
 */
function processFile(file) {
    const reader = new FileReader();
    reader.onload = async (e) => {
        const svgContent = e.target.result;
        await convertToAllSizes(svgContent);
        previewArea.style.display = 'block';
    };
    reader.readAsText(file);
}

/**
 * 转换SVG为所有尺寸的PNG
 */
async function convertToAllSizes(svgContent) {
    for (const size of ICON_SIZES) {
        await convertToPng(svgContent, size);
    }
}

/**
 * 将SVG转换为指定尺寸的PNG
 */
function convertToPng(svgContent, size) {
    return new Promise((resolve) => {
        const canvas = document.getElementById(`preview${size}`);
        const ctx = canvas.getContext('2d');
        
        const img = new Image();
        img.onload = () => {
            ctx.clearRect(0, 0, size, size);
            ctx.drawImage(img, 0, 0, size, size);
            resolve();
        };
        
        const blob = new Blob([svgContent], {type: 'image/svg+xml'});
        img.src = URL.createObjectURL(blob);
    });
}

/**
 * 下载所有图标
 */
async function downloadIcons() {
    const zip = new JSZip();
    
    for (const size of ICON_SIZES) {
        const canvas = document.getElementById(`preview${size}`);
        const imageData = canvas.toDataURL('image/png');
        const base64Data = imageData.replace(/^data:image\/png;base64,/, "");
        zip.file(`icon${size}.png`, base64Data, {base64: true});
    }
    
    const content = await zip.generateAsync({type: "blob"});
    const link = document.createElement('a');
    link.href = URL.createObjectURL(content);
    link.download = 'icons.zip';
    link.click();
}

// 初始化应用
initializeEventListeners(); 