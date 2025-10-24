/**
 * The Bar Berlin - Gallery & Lightbox
 * Handles image gallery and lightbox functionality
 */

// =====================================================
// GALLERY INITIALIZATION
// =====================================================
document.addEventListener('DOMContentLoaded', function() {
    initGallery();
    initLightbox();
});

// =====================================================
// GALLERY
// =====================================================
function initGallery() {
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (galleryItems.length === 0) return;

    galleryItems.forEach((item, index) => {
        // Add click event to open lightbox
        item.addEventListener('click', function() {
            openLightbox(index);
        });

        // Add keyboard accessibility
        item.setAttribute('tabindex', '0');
        item.setAttribute('role', 'button');
        item.setAttribute('aria-label', `Bild ${index + 1} in Vollbild öffnen`);

        item.addEventListener('keypress', function(e) {
            if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                openLightbox(index);
            }
        });

        // Add staggered animation delay
        item.style.animationDelay = `${index * 0.1}s`;
    });
}

// =====================================================
// LIGHTBOX
// =====================================================
let currentImageIndex = 0;
let galleryImages = [];

function initLightbox() {
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightboxImage');
    const lightboxClose = document.getElementById('lightboxClose');
    const lightboxPrev = document.getElementById('lightboxPrev');
    const lightboxNext = document.getElementById('lightboxNext');
    const lightboxCounter = document.getElementById('lightboxCounter');

    if (!lightbox) return;

    // Get all gallery images
    const galleryItems = document.querySelectorAll('.gallery-item img');
    galleryImages = Array.from(galleryItems).map(img => ({
        src: img.src,
        alt: img.alt
    }));

    // Close lightbox
    lightboxClose.addEventListener('click', closeLightbox);

    // Previous image
    lightboxPrev.addEventListener('click', function() {
        navigateLightbox('prev');
    });

    // Next image
    lightboxNext.addEventListener('click', function() {
        navigateLightbox('next');
    });

    // Close on overlay click
    lightbox.addEventListener('click', function(e) {
        if (e.target === lightbox) {
            closeLightbox();
        }
    });

    // Keyboard navigation
    document.addEventListener('keydown', function(e) {
        if (!lightbox.classList.contains('active')) return;

        switch(e.key) {
            case 'Escape':
                closeLightbox();
                break;
            case 'ArrowLeft':
                navigateLightbox('prev');
                break;
            case 'ArrowRight':
                navigateLightbox('next');
                break;
        }
    });

    // Touch swipe support
    let touchStartX = 0;
    let touchEndX = 0;

    lightbox.addEventListener('touchstart', function(e) {
        touchStartX = e.changedTouches[0].screenX;
    });

    lightbox.addEventListener('touchend', function(e) {
        touchEndX = e.changedTouches[0].screenX;
        handleSwipe();
    });

    function handleSwipe() {
        const swipeThreshold = 50;
        const diff = touchStartX - touchEndX;

        if (Math.abs(diff) > swipeThreshold) {
            if (diff > 0) {
                // Swipe left - next image
                navigateLightbox('next');
            } else {
                // Swipe right - previous image
                navigateLightbox('prev');
            }
        }
    }

    // Preload adjacent images for faster navigation
    function preloadAdjacentImages(index) {
        const prevIndex = (index - 1 + galleryImages.length) % galleryImages.length;
        const nextIndex = (index + 1) % galleryImages.length;

        [prevIndex, nextIndex].forEach(i => {
            const img = new Image();
            img.src = galleryImages[i].src;
        });
    }

    // Update counter
    function updateCounter() {
        if (lightboxCounter) {
            lightboxCounter.textContent = `${currentImageIndex + 1} / ${galleryImages.length}`;
        }
    }

    // Open lightbox
    window.openLightbox = function(index) {
        currentImageIndex = index;
        const image = galleryImages[index];

        lightboxImage.src = image.src;
        lightboxImage.alt = image.alt;
        lightbox.classList.add('active');
        document.body.style.overflow = 'hidden';

        updateCounter();
        preloadAdjacentImages(index);

        // Animate image in
        lightboxImage.style.opacity = '0';
        lightboxImage.style.transform = 'scale(0.8)';

        setTimeout(() => {
            lightboxImage.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            lightboxImage.style.opacity = '1';
            lightboxImage.style.transform = 'scale(1)';
        }, 50);
    };

    // Close lightbox
    function closeLightbox() {
        lightbox.classList.remove('active');
        document.body.style.overflow = '';

        // Reset image
        setTimeout(() => {
            lightboxImage.src = '';
            lightboxImage.alt = '';
        }, 300);
    }

    // Navigate lightbox
    function navigateLightbox(direction) {
        // Fade out current image
        lightboxImage.style.opacity = '0';
        lightboxImage.style.transform = direction === 'next' ? 'scale(0.8)' : 'scale(1.2)';

        setTimeout(() => {
            if (direction === 'next') {
                currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
            } else {
                currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
            }

            const image = galleryImages[currentImageIndex];
            lightboxImage.src = image.src;
            lightboxImage.alt = image.alt;

            updateCounter();
            preloadAdjacentImages(currentImageIndex);

            // Fade in new image
            setTimeout(() => {
                lightboxImage.style.opacity = '1';
                lightboxImage.style.transform = 'scale(1)';
            }, 50);
        }, 200);
    }
}

// =====================================================
// GALLERY FILTERING (Optional Enhancement)
// =====================================================
function initGalleryFilter() {
    const filterButtons = document.querySelectorAll('[data-filter]');
    const galleryItems = document.querySelectorAll('.gallery-item');

    if (filterButtons.length === 0) return;

    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filter = this.dataset.filter;

            // Update active button
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');

            // Filter gallery items
            galleryItems.forEach(item => {
                if (filter === 'all' || item.dataset.category === filter) {
                    item.style.display = 'block';
                    item.style.animation = 'fadeIn 0.5s ease';
                } else {
                    item.style.display = 'none';
                }
            });
        });
    });
}

// =====================================================
// IMAGE LAZY LOADING ENHANCEMENT
// =====================================================
function enhancedImageLoading() {
    const images = document.querySelectorAll('.gallery-item img');

    images.forEach(img => {
        // Add loading placeholder
        const placeholder = document.createElement('div');
        placeholder.className = 'image-placeholder';
        placeholder.style.cssText = `
            position: absolute;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
            background-size: 200% 100%;
            animation: loading 1.5s infinite;
        `;

        // Insert placeholder
        if (img.parentElement.style.position !== 'relative') {
            img.parentElement.style.position = 'relative';
        }
        img.parentElement.insertBefore(placeholder, img);

        // Remove placeholder when image loads
        img.addEventListener('load', function() {
            placeholder.style.opacity = '0';
            setTimeout(() => placeholder.remove(), 300);
        });

        // Handle image load errors
        img.addEventListener('error', function() {
            placeholder.innerHTML = '<div style="display: flex; align-items: center; justify-content: center; height: 100%; color: #999;">Bild konnte nicht geladen werden</div>';
        });
    });

    // Add loading animation CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes loading {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
        }
    `;
    document.head.appendChild(style);
}

// =====================================================
// GALLERY MASONRY LAYOUT (Optional)
// =====================================================
function initMasonryLayout() {
    const gallery = document.querySelector('.gallery-grid');

    if (!gallery || !gallery.classList.contains('masonry')) return;

    function resizeGridItem(item) {
        const grid = gallery;
        const rowHeight = parseInt(window.getComputedStyle(grid).getPropertyValue('grid-auto-rows'));
        const rowGap = parseInt(window.getComputedStyle(grid).getPropertyValue('grid-row-gap'));
        const itemContent = item.querySelector('img');
        const itemHeight = itemContent.getBoundingClientRect().height;
        const rowSpan = Math.ceil((itemHeight + rowGap) / (rowHeight + rowGap));

        item.style.gridRowEnd = `span ${rowSpan}`;
    }

    function resizeAllGridItems() {
        const items = gallery.querySelectorAll('.gallery-item');
        items.forEach(item => resizeGridItem(item));
    }

    // Resize on load and window resize
    window.addEventListener('load', resizeAllGridItems);
    window.addEventListener('resize', debounce(resizeAllGridItems, 200));

    // Resize when images load
    const images = gallery.querySelectorAll('img');
    images.forEach(img => {
        img.addEventListener('load', function() {
            resizeGridItem(this.closest('.gallery-item'));
        });
    });
}

// =====================================================
// UTILITY FUNCTIONS
// =====================================================
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// =====================================================
// EXPORTS
// =====================================================
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        initGallery,
        initLightbox,
        initGalleryFilter,
        enhancedImageLoading,
        initMasonryLayout
    };
}
