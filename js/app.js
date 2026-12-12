/* app.js — parallax, magnetic text, mobile card touch, masonry, image preview, copy buttons, fade-in, back-to-top */

(function() {
  'use strict';

  const COS_CDN_BASE = 'https://grjltp-1305447954.cos.ap-guangzhou.myqcloud.com';

  function initParallax() {
    const bgImage = document.querySelector('.g-bg-image, #home-bg');
    const corners = document.querySelectorAll('.g-corner');

    if (!bgImage) return;

    const sensitivity = 120;
    const cornerSensitivity = 160;

    document.addEventListener('mousemove', function(e) {
      const centerX = window.innerWidth / 2;
      const centerY = window.innerHeight / 2;
      const mouseX = e.clientX;
      const mouseY = e.clientY;

      applyParallax(mouseX, mouseY, centerX, centerY);
    });

    document.addEventListener('touchmove', function(e) {
      if (e.touches.length === 1) {
        const touch = e.touches[0];
        const centerX = window.innerWidth / 2;
        const centerY = window.innerHeight / 2;
        applyParallax(touch.clientX, touch.clientY, centerX, centerY);
      }
    });

    document.addEventListener('touchend', resetParallax);
    document.addEventListener('mouseleave', resetParallax);

    function applyParallax(mouseX, mouseY, centerX, centerY) {
      const bgOffsetX = (mouseX - centerX) / sensitivity;
      const bgOffsetY = (mouseY - centerY) / sensitivity;
      bgImage.style.transform = `translate(${-bgOffsetX}px, ${-bgOffsetY}px)`;

      corners.forEach(function(corner) {
        const offsetX = (mouseX - centerX) / cornerSensitivity;
        const offsetY = (mouseY - centerY) / cornerSensitivity;
        corner.style.transform = `translate(${offsetX}px, ${offsetY}px)`;
      });
    }

    function resetParallax() {
      bgImage.style.transform = 'translate(0, 0)';
      corners.forEach(function(corner) {
        corner.style.transform = 'translate(0, 0)';
      });
    }
  }

  function initMagneticText() {
    const strength = 8;

    const targetSelectors = [

      '.m-hero__greeting',
      '.m-hero__name',
      '.m-hero__title',
      '.m-hero__desc',

      '.m-title',
      '.m-subtitle',
      '.m-timeline__title',
      '.m-timeline__company',
      '.m-timeline__period',

      '.m-works__category-card h3',
      '.m-works__category-card p',

      '.m-contact__label',
      '.m-contact__value'
    ];

    targetSelectors.forEach(function(selector) {
      const containers = document.querySelectorAll(selector);

      containers.forEach(function(container) {
        const originalHTML = container.innerHTML;
        const isSmallText = selector === '.m-hero__desc';

        container.innerHTML = '';

        let charIndex = 0;
        for (let i = 0; i < originalHTML.length; i++) {
          const char = originalHTML[i];

          if (originalHTML.substring(i, i + 4) === '<br>') {
            const br = document.createElement('br');
            container.appendChild(br);
            i += 3;
            continue;
          }

          if (char === '<') {
            const tagEnd = originalHTML.indexOf('>', i);
            if (tagEnd !== -1) {
              const tag = originalHTML.substring(i, tagEnd + 1);
              container.innerHTML += tag;
              i = tagEnd;
              continue;
            }
          }

          const span = document.createElement('span');
          span.className = 'magnetic-char';
          if (isSmallText) {
            span.classList.add('magnetic-char--small');
          }
          if (char === '|') {
            span.classList.add('magnetic-char--divider');
          }
          span.textContent = char;
          container.appendChild(span);
          charIndex++;
        }

        const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

        const chars = container.querySelectorAll('.magnetic-char');

        if (isMobile) {
          let gyroX = 0;
          let gyroY = 0;

          window.addEventListener('deviceorientation', function(e) {
            gyroX = e.gamma || 0;
            gyroY = e.beta || 0;

            chars.forEach(function(charEl) {
              const moveX = gyroX * 0.5;
              const moveY = gyroY * 0.3;
              charEl.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });
          });

          window.addEventListener('touchend', function() {
            chars.forEach(function(charEl) {
              charEl.style.transform = 'translate(0, 0)';
            });
          });
        } else {
          chars.forEach(function(charEl) {
            charEl.addEventListener('mousemove', function(e) {
              const rect = charEl.getBoundingClientRect();
              const centerX = rect.left + rect.width / 2;
              const centerY = rect.top + rect.height / 2;

              const deltaX = (e.clientX - centerX) / (rect.width / 2);
              const deltaY = (e.clientY - centerY) / (rect.height / 2);

              const moveX = deltaX * strength;
              const moveY = deltaY * strength;

              charEl.style.transform = `translate(${moveX}px, ${moveY}px)`;
            });

            charEl.addEventListener('mouseleave', function() {
              charEl.style.transform = 'translate(0, 0)';
            });
          });
        }
      });
    });
  }

  function initMobileCardTouch() {
    const categoryCards = document.querySelectorAll('.m-works__category-card');

    const isMobile = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    if (!isMobile) return;

    categoryCards.forEach(function(card) {
      card.addEventListener('touchstart', function() {
        this.classList.add('touch-active');
      });

      card.addEventListener('touchend', function() {
        this.classList.remove('touch-active');
      });

      card.addEventListener('touchcancel', function() {
        this.classList.remove('touch-active');
      });
    });
  }

  function initWorksMasonry() {
    const categories = document.getElementById('works-categories');
    const masonry = document.getElementById('works-masonry');
    const masonryGrid = document.getElementById('masonry-grid');
    const masonryTitle = document.getElementById('masonry-title');
    const backBtn = document.getElementById('works-back');

    if (!categories || !masonry) return;

    const worksData = {
      brand: {
        title: '平面设计',
        folder: COS_CDN_BASE + '/zyk/pm/',
        items: ['mp (1).jpg', 'mp (2).jpg', 'mp (3).jpg', 'mp (4).jpg', 'mp (5).jpg', 'mp (6).jpg', 'mp (7).jpg', 'mp (8).jpg', 'mp (9).jpg', 'mp (10).jpg', 'mp (11).jpg', 'mp (12).jpg', 'mp (13).jpg', 'mp (14).jpg', 'mp (15).jpg', 'mp (16).jpg', 'mp (17).jpg', 'mp (18).jpg', 'mp (19).jpg', 'mp (20).jpg']
      },
      ecommerce: {
        title: '电商美工',
        folder: COS_CDN_BASE + '/zyk/ds/',
        items: ['ds (1).jpg', 'ds (2).jpg', 'ds (3).jpg', 'ds (4).jpg', 'ds (5).jpg', 'ds (6).jpg', 'ds (7).jpg', 'ds (8).jpg']
      },
      poster: {
        title: '衍生品设计',
        folder: COS_CDN_BASE + '/zyk/ysp/',
        items: ['ysp (1).jpg', 'ysp (2).jpg', 'ysp (3).jpg', 'ysp (4).jpg', 'ysp (5).jpg', 'ysp (6).jpg', 'ysp (7).jpg', 'ysp (8).jpg', 'ysp (9).jpg', 'ysp (10).jpg', 'ysp (11).jpg', 'ysp (12).jpg', 'ysp (13).jpg', 'ysp (14).jpg', 'ysp (15).jpg', 'ysp (16).jpg', 'ysp (17).jpg']
      },
      photo: {
        title: '摄影',
        folder: COS_CDN_BASE + '/zyk/sy/',
        items: ['sy (1).jpg']
      },
      video: {
        title: '视频',
        folder: COS_CDN_BASE + '/zyk/sp/',
        items: ['sp (1).mp4']
      }
    };

    const columnCount = 5;
    const gap = 8;
    let loadedImages = 0;
    let totalImages = 0;

    function waterfallLayout() {
      const containerWidth = masonryGrid.offsetWidth;
      const columnWidth = (containerWidth - gap * (columnCount - 1)) / columnCount;
      const columnHeights = new Array(columnCount).fill(0);

      const items = masonryGrid.querySelectorAll('.m-works__masonry-item');

      items.forEach(function(item) {
        let minHeight = columnHeights[0];
        let minIndex = 0;
        for (let i = 1; i < columnCount; i++) {
          if (columnHeights[i] < minHeight) {
            minHeight = columnHeights[i];
            minIndex = i;
          }
        }

        const left = minIndex * (columnWidth + gap);
        const top = minHeight;

        item.style.width = columnWidth + 'px';
        item.style.left = left + 'px';
        item.style.top = top + 'px';

        const img = item.querySelector('img');
        const video = item.querySelector('video');
        if (img && img.complete && img.naturalWidth > 0) {
          const imgHeight = (columnWidth / img.naturalWidth) * img.naturalHeight;
          columnHeights[minIndex] += imgHeight + gap;
        } else if (video) {
          const videoHeight = (columnWidth / 16) * 9;
          columnHeights[minIndex] += videoHeight + gap;
        }
      });

      const maxHeight = Math.max(...columnHeights) - gap;
      masonryGrid.style.height = maxHeight + 'px';
    }

    const categoryCards = categories.querySelectorAll('.m-works__category-card');
    categoryCards.forEach(function(card) {
      card.addEventListener('click', function() {
        const category = this.dataset.category;
        const data = worksData[category];

        if (data) {
          masonryTitle.textContent = data.title;

          masonryGrid.innerHTML = '';
          masonryGrid.style.height = 'auto';
          loadedImages = 0;
          totalImages = data.items.length;

          data.items.forEach(function(item) {
            const div = document.createElement('div');
            div.className = 'm-works__masonry-item';

            if (data.folder) {
              const isVideo = item.endsWith('.mp4') || item.endsWith('.webm') || item.endsWith('.mov');
              if (isVideo) {
                const video = document.createElement('video');
                video.src = data.folder + item;
                video.style.width = '100%';
                video.style.display = 'block';
                video.controls = true;
                video.muted = true;
                video.loop = true;
                div.appendChild(video);
                loadedImages++;
              } else {
                const img = document.createElement('img');
                img.loading = 'lazy';
                img.src = data.folder + item;
                img.alt = item;
                img.style.width = '100%';
                img.style.display = 'block';

                img.onload = function() {
                  loadedImages++;
                  if (loadedImages === totalImages) {
                    waterfallLayout();
                  }
                };

                img.onerror = function() {
                  loadedImages++;
                };

                div.appendChild(img);
              }
            } else {
              div.innerHTML = '<div class="placeholder">' + item + '</div>';
            }

            masonryGrid.appendChild(div);
          });

          categories.classList.add('hidden');
          masonry.classList.add('active');

          setTimeout(waterfallLayout, 100);
        }
      });
    });

    backBtn.addEventListener('click', function() {
      masonry.classList.remove('active');
      categories.classList.remove('hidden');
    });

    window.addEventListener('resize', function() {
      if (masonry.classList.contains('active')) {
        waterfallLayout();
      }
    });
  }

  function initImagePreview() {
    const preview = document.getElementById('works-preview');
    const previewImg = document.getElementById('preview-img');

    if (!preview || !previewImg) return;

    let scale = 1;
    let translateX = 0;
    let translateY = 0;
    let isDragging = false;
    let startX, startY;
    let lastTouchDistance = 0;
    let isMobileTouch = false;

    function openPreview(imgEl) {
      const imgSrc = imgEl.src;
      const imgAlt = imgEl.alt || '预览图片';
      previewImg.src = imgSrc;
      previewImg.alt = imgAlt;
      preview.classList.add('active');
      document.body.style.overflow = 'hidden';
      scale = 1;
      translateX = 0;
      translateY = 0;
      updateTransform();
    }

    function closePreview() {
      preview.classList.remove('active');
      previewImg.src = '';
      document.body.style.overflow = '';
      scale = 1;
      translateX = 0;
      translateY = 0;
      updateTransform();
    }

    function updateTransform() {
      previewImg.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    }

    document.addEventListener('click', function(e) {
      if (isMobileTouch) return;

      if (e.target === previewImg) {
        closePreview();
        return;
      }

      if (e.target.classList.contains('m-works__preview-close')) {
        closePreview();
        return;
      }

      if (e.target === preview) {
        closePreview();
        return;
      }

      if (e.target.tagName === 'IMG' && e.target.closest('.m-works__masonry-item')) {
        openPreview(e.target);
      }
    });

    preview.addEventListener('wheel', function(e) {
      e.preventDefault();
      const delta = e.deltaY > 0 ? 0.9 : 1.1;
      scale = Math.max(0.5, Math.min(scale * delta, 5));
      updateTransform();
    });

    previewImg.addEventListener('mousedown', function(e) {
      if (scale > 1) {
        isDragging = true;
        startX = e.clientX - translateX;
        startY = e.clientY - translateY;
        previewImg.style.cursor = 'grabbing';
      }
    });

    document.addEventListener('mousemove', function(e) {
      if (isDragging) {
        translateX = e.clientX - startX;
        translateY = e.clientY - startY;
        updateTransform();
      }
    });

    document.addEventListener('mouseup', function() {
      isDragging = false;
      previewImg.style.cursor = scale > 1 ? 'grab' : 'default';
    });

    document.addEventListener('touchend', function(e) {
      const target = e.target;
      isMobileTouch = true;
      setTimeout(function() { isMobileTouch = false; }, 300);

      if (target.tagName === 'IMG' && target.closest('.m-works__masonry-item')) {
        openPreview(target);
      }

      if (target.classList.contains('m-works__preview-close')) {
        closePreview();
      }

      if (target === preview) {
        closePreview();
      }
    });
    preview.addEventListener('touchstart', function(e) {
      if (e.touches.length === 2) {
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        lastTouchDistance = Math.sqrt(dx * dx + dy * dy);
      }
    });

    preview.addEventListener('touchmove', function(e) {
      if (e.touches.length === 2) {
        e.preventDefault();
        const dx = e.touches[0].clientX - e.touches[1].clientX;
        const dy = e.touches[0].clientY - e.touches[1].clientY;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (lastTouchDistance > 0) {
          const ratio = distance / lastTouchDistance;
          scale = Math.max(0.5, Math.min(scale * ratio, 5));
          updateTransform();
        }
        lastTouchDistance = distance;
      }
    });

    preview.addEventListener('touchend', function(e) {
      lastTouchDistance = 0;
    });

    document.addEventListener('keydown', function(e) {
      if (e.key === 'Escape' && preview.classList.contains('active')) {
        closePreview();
      }
    });
  }

  function initCopyButtons() {
    const copyButtons = document.querySelectorAll('.m-contact__copy');
    const toast = document.getElementById('copy-toast');
    if (!copyButtons.length) return;

    let toastTimer = null;
    function showToast(msg) {
      if (!toast) return;
      toast.textContent = msg;
      toast.classList.add('is-visible');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function() {
        toast.classList.remove('is-visible');
      }, 1800);
    }

    function fallbackCopy(text) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(textarea);
    }

    copyButtons.forEach(function(btn) {
      btn.addEventListener('click', function() {
        const valueEl = btn.parentElement.querySelector('.m-contact__value');
        if (!valueEl) return;
        const text = valueEl.getAttribute('data-copy') || valueEl.textContent.trim();
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function() {
            showToast('已复制到剪贴板');
          }).catch(function() {
            fallbackCopy(text);
            showToast('已复制到剪贴板');
          });
        } else {
          fallbackCopy(text);
          showToast('已复制到剪贴板');
        }
        btn.classList.add('is-copied');
        btn.textContent = '已复制';
        setTimeout(function() {
          btn.classList.remove('is-copied');
          btn.textContent = '复制';
        }, 1800);
      });
    });
  }

  function initFadeIn() {
    const targets = document.querySelectorAll('.g-fade-in');
    if (!targets.length) return;

    if (!('IntersectionObserver' in window)) {
      targets.forEach(function(el) { el.classList.add('g-fade-in--visible'); });
      return;
    }

    const observer = new IntersectionObserver(function(entries) {
      entries.forEach(function(entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('g-fade-in--visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

    targets.forEach(function(el) { observer.observe(el); });
  }

  function initBackToTop() {
    const btn = document.getElementById('back-to-top');
    if (!btn) return;

    function update() {
      if (window.scrollY > 400) {
        btn.classList.add('is-visible');
      } else {
        btn.classList.remove('is-visible');
      }
    }

    window.addEventListener('scroll', update, { passive: true });
    update();

    btn.addEventListener('click', function() {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function onDOMReady() {
    initParallax();

    initMagneticText();

    initMobileCardTouch();

    initWorksMasonry();

    initImagePreview();

    initCopyButtons();

    initFadeIn();

    initBackToTop();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', onDOMReady);
  } else {
    onDOMReady();
  }
})();
