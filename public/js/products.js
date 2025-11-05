// Load products from API
async function loadProducts() {
    const container = document.getElementById('products-container');
    if (!container) return;

    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Ошибка загрузки товаров');
        
        const products = await response.json();
        
        if (products.length === 0) {
            container.innerHTML = '<div class="loading">Товары не найдены</div>';
            return;
        }

        container.innerHTML = products.map(product => `
            <article class="card">
                <div class="card-media" style="--bg:url('${product.image_url || '/imges/photo-1759259639612-a2ed24369261.avif'}');"></div>
                <div class="card-body">
                    <h3>${escapeHtml(product.name)}</h3>
                    <p>${escapeHtml(product.description || '')}</p>
                    <div class="card-foot">
                        <span class="price">${formatPrice(product.price)}</span>
                        <a href="#contact" class="btn btn-small">Заказать</a>
                    </div>
                </div>
            </article>
        `).join('');

        // Reinitialize lazy loading for new images
        initLazyLoading();
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<div class="loading">Ошибка загрузки товаров. Попробуйте позже.</div>';
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function formatPrice(price) {
    return new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0
    }).format(price);
}

function initLazyLoading() {
    const cards = Array.prototype.slice.call(document.querySelectorAll('.card-media'));
    
    if (!('IntersectionObserver' in window)) {
        cards.forEach(function(c) { 
            c.style.backgroundImage = getComputedStyle(c).getPropertyValue('--bg'); 
        });
        return;
    }
    
    const io = new IntersectionObserver(function(entries) {
        entries.forEach(function(entry) {
            if (entry.isIntersecting) {
                const el = entry.target;
                el.style.backgroundImage = getComputedStyle(el).getPropertyValue('--bg');
                io.unobserve(el);
            }
        });
    }, { rootMargin: '200px' });
    
    cards.forEach(function(c) { 
        io.observe(c); 
    });
}

// Load products when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', loadProducts);
} else {
    loadProducts();
}

