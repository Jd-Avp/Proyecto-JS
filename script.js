document.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('whiteboard');
    const ctx = canvas.getContext('2d');

    const colorPicker = document.getElementById('colorPicker');
    const lineWidth = document.getElementById('lineWidth');
    const clearBtn = document.getElementById('clearBtn');
    const saveBtn = document.getElementById('saveBtn');
    const undoBtn = document.getElementById('undoBtn');
    const redoBtn = document.getElementById('redoBtn');
    const toolBtns = document.querySelectorAll('.tool-btn');


    let isDrawing = false;
    let currentTool = 'pencil';
    let startX, startY;
    let snapshot;
    let history = [];
    let historyIndex = -1;

 
    function setCanvasSize() {
        
        const currentImageData = history[historyIndex];
        
        canvas.width = window.innerWidth * 0.9;
        canvas.height = window.innerHeight * 0.7;
        
        
        ctx.strokeStyle = colorPicker.value;
        ctx.lineWidth = lineWidth.value;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';

       
        if (currentImageData) {
            ctx.putImageData(currentImageData, 0, 0);
        }
    }

    function saveState() {
        history = history.slice(0, historyIndex + 1);
        history.push(ctx.getImageData(0, 0, canvas.width, canvas.height));
        historyIndex++;
    }

    function getEventPosition(e) {
        const rect = canvas.getBoundingClientRect();
        const touch = e.touches ? e.touches[0] : null;
        return {
            x: (touch ? touch.clientX : e.clientX) - rect.left,
            y: (touch ? touch.clientY : e.clientY) - rect.top,
        };
    }

    function startDrawing(e) {
        isDrawing = true;
        const pos = getEventPosition(e);
        startX = pos.x;
        startY = pos.y;
        
        ctx.beginPath();
        
        
        snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
        
        if (currentTool === 'pencil') {
            ctx.moveTo(pos.x, pos.y);
        }
    }

    function draw(e) {
        if (!isDrawing) return;
        e.preventDefault();

        const pos = getEventPosition(e);

        if (currentTool !== 'pencil') {
            
            ctx.putImageData(snapshot, 0, 0);
        }

        if (currentTool === 'pencil') {
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else if (currentTool === 'rectangle') {
            ctx.strokeRect(startX, startY, pos.x - startX, pos.y - startY);
        } else if (currentTool === 'circle') {
            ctx.beginPath();
            const radius = Math.sqrt(Math.pow(pos.x - startX, 2) + Math.pow(pos.y - startY, 2));
            ctx.arc(startX, startY, radius, 0, 2 * Math.PI);
            ctx.stroke();
        }
    }

    function stopDrawing() {
        if (!isDrawing) return;
        isDrawing = false;
        saveState(); 
    }

    
    canvas.addEventListener('mousedown', startDrawing);
    canvas.addEventListener('mousemove', draw);
    canvas.addEventListener('mouseup', stopDrawing);
    canvas.addEventListener('mouseout', () => { isDrawing = false; }); 

    canvas.addEventListener('touchstart', startDrawing, { passive: false });
    canvas.addEventListener('touchmove', draw, { passive: false });
    canvas.addEventListener('touchend', stopDrawing);

    toolBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelector('.tool-btn.active').classList.remove('active');
            btn.classList.add('active');
            currentTool = btn.dataset.tool;
        });
    });

    colorPicker.addEventListener('change', (e) => ctx.strokeStyle = e.target.value);
    lineWidth.addEventListener('input', (e) => ctx.lineWidth = e.target.value);

    clearBtn.addEventListener('click', () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        saveState();
    });

    saveBtn.addEventListener('click', () => {
        const link = document.createElement('a');
        link.download = 'mi-dibujo.png';
        link.href = canvas.toDataURL();
        link.click();
    });

    undoBtn.addEventListener('click', () => {
        if (historyIndex > 0) {
            historyIndex--;
            ctx.putImageData(history[historyIndex], 0, 0);
        }
    });

    redoBtn.addEventListener('click', () => {
        if (historyIndex < history.length - 1) {
            historyIndex++;
            ctx.putImageData(history[historyIndex], 0, 0);
        }
    });
    
    
    setCanvasSize();
    saveState(); 
    window.addEventListener('resize', setCanvasSize);
});