// Admin panel JavaScript
let authToken = localStorage.getItem('adminToken');
let currentEditId = null;

// Check if user is logged in
if (authToken) {
    document.getElementById('login-container').style.display = 'none';
    document.getElementById('admin-container').style.display = 'block';
    loadProducts();
} else {
    document.getElementById('login-container').style.display = 'block';
    document.getElementById('admin-container').style.display = 'none';
}

// Login form
document.getElementById('login-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const errorDiv = document.getElementById('login-error');

    try {
        const response = await fetch('/api/admin/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        if (!response.ok) {
            let errorMessage = 'Ошибка входа';
            try {
                const error = await response.json();
                errorMessage = error.error || errorMessage;
            } catch (e) {
                // If response is not JSON, use status text
                errorMessage = response.statusText || errorMessage;
            }
            throw new Error(errorMessage);
        }

        const data = await response.json();
        authToken = data.token;
        localStorage.setItem('adminToken', authToken);
        
        document.getElementById('login-container').style.display = 'none';
        document.getElementById('admin-container').style.display = 'block';
        loadProducts();
        errorDiv.textContent = '';
    } catch (error) {
        errorDiv.textContent = error.message;
    }
});

// Logout
document.getElementById('logout-btn').addEventListener('click', () => {
    authToken = null;
    localStorage.removeItem('adminToken');
    document.getElementById('login-container').style.display = 'block';
    document.getElementById('admin-container').style.display = 'none';
    document.getElementById('product-form').reset();
    document.getElementById('image-preview').innerHTML = '';
    currentEditId = null;
    updateFormState();
});

// Image preview
document.getElementById('product-image').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const previewText = currentEditId ? 'Новое изображение:' : 'Предпросмотр:';
            document.getElementById('image-preview').innerHTML = 
                `<div style="margin-bottom: 8px; color: #c7d0d3; font-size: 12px;">${previewText}</div>
                 <img src="${e.target.result}" alt="Preview" />`;
            if (currentEditId) {
                document.getElementById('image-edit-hint').style.display = 'none';
            }
        };
        reader.readAsDataURL(file);
    }
});

// Product form submit
document.getElementById('product-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('name', document.getElementById('product-name').value);
    formData.append('description', document.getElementById('product-description').value);
    formData.append('price', document.getElementById('product-price').value);
    
    const imageInput = document.getElementById('product-image');
    if (imageInput.files[0]) {
        formData.append('image', imageInput.files[0]);
    }

    const url = currentEditId 
        ? `/api/products/${currentEditId}`
        : '/api/products';
    const method = currentEditId ? 'PUT' : 'POST';

    try {
        const response = await fetch(url, {
            method,
            headers: {
                'Authorization': `Bearer ${authToken}`
            },
            body: formData
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Ошибка сохранения товара');
        }

        document.getElementById('product-form').reset();
        document.getElementById('image-preview').innerHTML = '';
        document.getElementById('image-hint').style.display = 'block';
        document.getElementById('image-edit-hint').style.display = 'none';
        currentEditId = null;
        updateFormState();
        loadProducts();
        alert('Товар успешно сохранен!');
    } catch (error) {
        alert(error.message);
    }
});

// Cancel edit
document.getElementById('cancel-edit-btn').addEventListener('click', () => {
    document.getElementById('product-form').reset();
    document.getElementById('image-preview').innerHTML = '';
    document.getElementById('image-hint').style.display = 'block';
    document.getElementById('image-edit-hint').style.display = 'none';
    currentEditId = null;
    updateFormState();
});

function updateFormState() {
    const submitBtn = document.getElementById('submit-btn');
    const cancelBtn = document.getElementById('cancel-edit-btn');
    
    if (currentEditId) {
        submitBtn.textContent = 'Обновить товар';
        cancelBtn.style.display = 'block';
    } else {
        submitBtn.textContent = 'Добавить товар';
        cancelBtn.style.display = 'none';
    }
}

// Load products
async function loadProducts() {
    const container = document.getElementById('products-list');
    
    try {
        const response = await fetch('/api/products');
        if (!response.ok) throw new Error('Ошибка загрузки товаров');
        
        const products = await response.json();
        
        if (products.length === 0) {
            container.innerHTML = '<div class="loading">Товары не найдены</div>';
            return;
        }

        container.innerHTML = products.map(product => `
            <div class="product-item">
                <img src="${product.image_url || '/imges/photo-1759259639612-a2ed24369261.avif'}" 
                     alt="${escapeHtml(product.name)}" 
                     class="product-item-image" />
                <div class="product-item-info">
                    <h3>${escapeHtml(product.name)}</h3>
                    <p>${escapeHtml(product.description || '')}</p>
                    <div class="product-item-price">${formatPrice(product.price)}</div>
                </div>
                <div class="product-item-actions">
                    <button class="btn btn-outline" onclick="editProduct(${product.id})">Редактировать</button>
                    <button class="btn btn-danger" onclick="deleteProduct(${product.id})">Удалить</button>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading products:', error);
        container.innerHTML = '<div class="loading">Ошибка загрузки товаров</div>';
    }
}

// Edit product
async function editProduct(id) {
    try {
        const response = await fetch(`/api/products/${id}`);
        if (!response.ok) throw new Error('Ошибка загрузки товара');
        
        const product = await response.json();
        
        document.getElementById('product-name').value = product.name;
        document.getElementById('product-description').value = product.description || '';
        document.getElementById('product-price').value = product.price;
        document.getElementById('edit-product-id').value = product.id;
        
        // Show current image
        if (product.image_url) {
            document.getElementById('image-preview').innerHTML = 
                `<div style="margin-bottom: 8px; color: #c7d0d3; font-size: 12px;">Текущее изображение:</div>
                 <img src="${product.image_url}" alt="Preview" />`;
            document.getElementById('image-hint').style.display = 'none';
            document.getElementById('image-edit-hint').style.display = 'block';
        } else {
            document.getElementById('image-preview').innerHTML = '';
            document.getElementById('image-hint').style.display = 'block';
            document.getElementById('image-edit-hint').style.display = 'none';
        }
        
        // Reset file input
        document.getElementById('product-image').value = '';
        
        currentEditId = product.id;
        updateFormState();
        
        // Scroll to form
        document.getElementById('product-form').scrollIntoView({ behavior: 'smooth' });
    } catch (error) {
        alert(error.message);
    }
}

// Delete product
async function deleteProduct(id) {
    if (!confirm('Вы уверены, что хотите удалить этот товар?')) return;
    
    try {
        const response = await fetch(`/api/products/${id}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error || 'Ошибка удаления товара');
        }

        loadProducts();
        alert('Товар успешно удален!');
    } catch (error) {
        alert(error.message);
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

// Make functions global
window.editProduct = editProduct;
window.deleteProduct = deleteProduct;

