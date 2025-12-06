document.addEventListener('DOMContentLoaded', () => {
    
    // --- Global DOM Elements ---
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const closeBtn = document.querySelector('.lightbox-close');
    const prevBtn = document.getElementById('prev-btn');
    const nextBtn = document.getElementById('next-btn');
    const downloadBtn = document.querySelector('.download-btn'); 
    const shareBtn = document.querySelector('.share-btn');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const galleryTabs = document.querySelectorAll('.gallery-content');
    const navbar = document.getElementById('navbar');
    const navLinksWithTabTarget = document.querySelectorAll('.nav-links a[data-tab-target]');

    // --- Data Storage for Lightbox Navigation ---
    let currentIndex = 0; // Index of the currently displayed image

    // -----------------------------------------------------
    // 1. STICKY NAVIGATION BAR
    // -----------------------------------------------------
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('sticky');
        } else {
            navbar.classList.remove('sticky');
        }
    });

    // -----------------------------------------------------
    // 2. IMAGE CAROUSEL/SLIDER (Top Hero Section)
    // -----------------------------------------------------
    let slideIndex = 1;
    let autoSlideTimer;

    function showSlides(n) {
        let i;
        const slides = document.getElementsByClassName("carousel-slide");
        if (n > slides.length) {slideIndex = 1}
        if (n < 1) {slideIndex = slides.length}
        
        for (i = 0; i < slides.length; i++) {
            slides[i].classList.remove('active');  
        }
        slides[slideIndex - 1].classList.add('active'); 
    }

    // Function exposed globally for HTML 'onclick' attributes
    window.changeSlide = function(n) {
        clearTimeout(autoSlideTimer);
        showSlides(slideIndex += n);
        startAutoPlay(); 
    }

    function autoPlay() {
        showSlides(slideIndex += 1);
        startAutoPlay();
    }
    
    function startAutoPlay() {
        // Auto-scrolls every 3 seconds (3000ms)
        autoSlideTimer = setTimeout(autoPlay, 3000); 
    }

    showSlides(slideIndex);
    startAutoPlay();


    // -----------------------------------------------------
    // 3. TAB SWITCHING LOGIC (Image Categories)
    // -----------------------------------------------------
    function activateTab(targetTabId) {
        // Deactivate all buttons and contents
        tabButtons.forEach(btn => btn.classList.remove('active'));
        galleryTabs.forEach(tab => tab.classList.remove('active'));

        // Activate the corresponding button and content
        const targetButton = document.querySelector(`.tab-btn[data-tab="${targetTabId}"]`);
        const targetContent = document.getElementById(targetTabId);

        if (targetButton) targetButton.classList.add('active');
        if (targetContent) targetContent.classList.add('active');
    }

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            const targetTabId = button.getAttribute('data-tab');
            activateTab(targetTabId);
        });
    });

    // Navigation links that also switch tabs
    navLinksWithTabTarget.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const targetId = link.getAttribute('href');
            const targetTabId = link.getAttribute('data-tab-target');

            // Scroll to the gallery section first
            document.querySelector(targetId).scrollIntoView({ behavior: 'smooth', block: 'start' });

            // Then switch the tab
            setTimeout(() => { activateTab(targetTabId); }, 500); 
        });
    });

    // Initial load: ensure the first tab is active
    if (tabButtons.length > 0) {
        const initialTabId = tabButtons[0].getAttribute('data-tab');
        activateTab(initialTabId);
    }
    
    // -----------------------------------------------------
    // 4. LIGHTBOX/MODAL LOGIC & NAVIGATION
    // -----------------------------------------------------
    
    // Gets the list of gallery items currently visible in the active tab.
    function getVisibleItems() {
        const activeTabContent = document.querySelector('.gallery-content.active');
        if (!activeTabContent) return [];
        return Array.from(activeTabContent.querySelectorAll('.gallery-item'));
    }
    
    function updateLightbox() {
        const visibleItems = getVisibleItems();
        const currentDetail = visibleItems[currentIndex];

        if (currentDetail) {
            const imageElement = currentDetail.querySelector('img');
            lightboxImage.src = imageElement.src;
            lightboxImage.alt = imageElement.alt;
            lightboxCaption.textContent = currentDetail.getAttribute('data-name');
        }
    }

    function showLightbox(clickedElement) {
        const visibleItems = getVisibleItems();
        
        // Find the index of the clicked element within the current visible list
        currentIndex = visibleItems.findIndex(item => item === clickedElement);

        if (currentIndex !== -1) {
            updateLightbox();
            lightbox.classList.remove('lightbox-hidden');
            lightbox.classList.add('lightbox-shown');
            
            // Disable body scroll when modal is open
            document.body.style.overflow = 'hidden'; 
        }
    }

    function hideLightbox() {
        lightbox.classList.remove('lightbox-shown');
        
        // Re-enable background scrolling
        document.body.style.overflow = ''; 
        
        // Small delay before applying display: none (via lightbox-hidden) for smooth opacity transition
        setTimeout(() => {
            lightbox.classList.add('lightbox-hidden');
        }, 300); 
    }

    // Function to handle Next/Previous logic
    function navigate(direction) {
        const visibleItems = getVisibleItems();
        const total = visibleItems.length;
        if (total === 0) return;

        // Circular navigation: wraps around from last to first (and vice-versa)
        currentIndex = (currentIndex + direction + total) % total;
        updateLightbox();
    }


    // --- Lightbox Event Listeners ---

    // 1. Open Lightbox on any Gallery Item Click
    document.querySelectorAll('.gallery-item').forEach((item) => {
        item.addEventListener('click', () => {
            showLightbox(item);
        });
    });

    // 2. Close Lightbox button
    closeBtn.addEventListener('click', hideLightbox);
    
    // 3. Close when clicking the dark background outside the image
    lightbox.addEventListener('click', (e) => {
        if (e.target === lightbox) {
            hideLightbox();
        }
    });

    // 4. Navigation Buttons (Prev/Next)
    prevBtn.addEventListener('click', (e) => {
        e.stopPropagation(); // Stops the click from propagating to the lightbox background
        navigate(-1);
    });

    nextBtn.addEventListener('click', (e) => {
        e.stopPropagation(); 
        navigate(1);
    });
    
    // 5. Action Button (Download)
    downloadBtn.addEventListener('click', () => {
        if (lightboxImage.src) {
            const a = document.createElement('a');
            a.href = lightboxImage.src;
            // Creates a filename based on the caption
            a.download = lightboxCaption.textContent.replace(/\s/g, '_') + '_WildEncounters.jpg'; 
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            alert(`Download initiated for: ${lightboxCaption.textContent}`);
        }
    });

    // 6. Action Button (Share - basic functionality)
    shareBtn.addEventListener('click', () => {
         const imageTitle = lightboxCaption.textContent;
         // Use the browser's native share API if available
         if (navigator.share) {
             navigator.share({
                 title: `Wild Encounters: ${imageTitle}`,
                 text: `Check out this amazing photo: ${imageTitle}`,
                 url: window.location.href // Shares the current page URL
             }).catch(error => console.log('Error sharing', error));
         } else {
             alert(`Sharing image: "${imageTitle}". Please copy the link manually.`);
         }
    });

    // 7. Keyboard Navigation (Arrows and Escape)
    document.addEventListener('keydown', (e) => {
        if (lightbox.classList.contains('lightbox-shown')) {
            if (e.key === 'ArrowLeft') {
                navigate(-1);
            } else if (e.key === 'ArrowRight') {
                navigate(1);
            } else if (e.key === 'Escape') {
                hideLightbox();
            }
        }
    });
});