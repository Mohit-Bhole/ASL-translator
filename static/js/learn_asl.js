// Learn ASL Page
const letters = 'abcdefghijklmnopqrstuvwxyz'.split('');
const numbers = '0123456789'.split('');
const special = [
    { char: ' ', name: 'Space' },
    { char: '.', name: 'Period' }
];

// Create ASL card
function createASLCard(char, name) {
    const card = document.createElement('div');
    card.className = 'asl-letter-card';
    
    const img = document.createElement('img');
    // Determine correct image name based on character type
    let imageName;
    if (char.match(/[0-9]/)) {
        // For numbers: hand1_0_bot_seg_1_cropped.jpeg
        imageName = `hand1_${char}_bot_seg_1_cropped.jpeg`;
    } else {
        // For letters: hand1_a_bot_seg_1_cropped.jpeg
        imageName = `hand1_${char}_bot_seg_1_cropped.jpeg`;
    }
    
    img.src = `/api/asl-images/${char}/${imageName}`;
    img.alt = `${name} (${char})`;
    img.loading = 'lazy';
    
    // Try alternative images if first one fails
    let attemptCount = 0;
    const alternatives = [
        `hand1_${char}_bot_seg_1_cropped.jpeg`,
        `hand1_${char}_dif_seg_1_cropped.jpeg`,
        `hand1_${char}_left_seg_1_cropped.jpeg`,
        `hand1_${char}_right_seg_1_cropped.jpeg`,
        `hand1_${char}_top_seg_1_cropped.jpeg`,
        `hand2_${char}_bot_seg_1_cropped.jpeg`
    ];
    
    img.onerror = function() {
        attemptCount++;
        if (attemptCount < alternatives.length) {
            this.src = `/api/asl-images/${char}/${alternatives[attemptCount]}`;
        } else {
            // Fallback to placeholder
            this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="200" height="200"%3E%3Crect width="200" height="200" fill="%23333"/%3E%3Ctext x="50%25" y="50%25" text-anchor="middle" dy=".3em" fill="white" font-size="48"%3E' + char.toUpperCase() + '%3C/text%3E%3C/svg%3E';
        }
    };
    
    const label = document.createElement('div');
    label.className = 'fw-bold mt-2';
    label.textContent = name || char.toUpperCase();
    
    card.appendChild(img);
    card.appendChild(label);
    
    card.addEventListener('click', () => {
        showSignModal(char, name || char.toUpperCase(), img.src);
    });
    
    return card;
}

// Show sign in modal
function showSignModal(char, name, imageSrc) {
    document.getElementById('signModalTitle').textContent = `${name} (${char})`;
    document.getElementById('signModalImage').src = imageSrc;
    const modal = new bootstrap.Modal(document.getElementById('signModal'));
    modal.show();
}

// Initialize page
function initPage() {
    const lettersGrid = document.getElementById('lettersGrid');
    const numbersGrid = document.getElementById('numbersGrid');
    const specialGrid = document.getElementById('specialGrid');
    
    // Load letters
    letters.forEach(char => {
        const card = createASLCard(char, char.toUpperCase());
        lettersGrid.appendChild(card);
    });
    
    // Load numbers
    numbers.forEach(num => {
        const card = createASLCard(num, num);
        numbersGrid.appendChild(card);
    });
    
    // Load special signs (skip for now as they may not have directories)
    // special.forEach(item => {
    //     const card = createASLCard(item.char, item.name);
    //     specialGrid.appendChild(card);
    // });
}

// Initialize on page load
document.addEventListener('DOMContentLoaded', initPage);

