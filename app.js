// ==================== API Configuration ====================
const API_BASE_URL = 'https://api.escuelajs.co/api/v1';
const ENDPOINTS = {
    PRODUCTS: `${API_BASE_URL}/products`,
};

// ==================== State Management ====================
const state = {
    allProducts: [],
    filteredProducts: [],
    currentPage: 1,
    pageSize: 10,
    sortField: null,
    sortOrder: 'asc',
    currentDetailProduct: null,
    searchTerm: '',
};

// ==================== DOM Elements ====================
const elements = {
    searchInput: document.getElementById('searchInput'),
    pageSize: document.getElementById('pageSize'),
    productsTableBody: document.getElementById('productsTableBody'),
    pagination: document.getElementById('pagination'),
    recordsInfo: document.getElementById('recordsInfo'),
    totalRecords: document.getElementById('totalRecords'),
    btnCreate: document.getElementById('btnCreate'),
    btnExportCsv: document.getElementById('btnExportCsv'),
    sortTitle: document.getElementById('sortTitle'),
    sortPrice: document.getElementById('sortPrice'),
    detailModal: new bootstrap.Modal(document.getElementById('detailModal')),
    detailModalBody: document.getElementById('detailModalBody'),
    btnEditModal: document.getElementById('btnEditModal'),
    editModal: new bootstrap.Modal(document.getElementById('editModal')),
    editForm: document.getElementById('editForm'),
    btnSaveEdit: document.getElementById('btnSaveEdit'),
    createModal: new bootstrap.Modal(document.getElementById('createModal')),
    createForm: document.getElementById('createForm'),
    btnSaveCreate: document.getElementById('btnSaveCreate'),
    toast: document.getElementById('toast'),
    toastHeader: document.getElementById('toastHeader'),
    toastBody: document.getElementById('toastBody'),
    toastTitle: document.getElementById('toastTitle'),
};

// ==================== Toast Notifications ====================
function showToast(message, type = 'info') {
    const toastInstance = new bootstrap.Toast(elements.toast);
    elements.toastTitle.textContent = type.charAt(0).toUpperCase() + type.slice(1);
    elements.toastBody.textContent = message;
    
    // Change toast styling based on type
    elements.toast.classList.remove('success', 'error', 'warning');
    elements.toast.classList.add(type);
    
    toastInstance.show();
}

// ==================== API Functions ====================
async function fetchProducts() {
    try {
        const response = await fetch(ENDPOINTS.PRODUCTS);
        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }
        const data = await response.json();
        state.allProducts = data;
        state.filteredProducts = [...data];
        elements.totalRecords.textContent = data.length;
        renderTable();
        updatePagination();
        showToast('Tải dữ liệu thành công!', 'success');
    } catch (error) {
        console.error('Error fetching products:', error);
        showToast('Lỗi khi tải dữ liệu!', 'error');
    }
}

async function updateProduct(productId, productData) {
    try {
        const response = await fetch(`${ENDPOINTS.PRODUCTS}/${productId}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const updatedProduct = await response.json();
        
        // Update local state
        const index = state.allProducts.findIndex(p => p.id === productId);
        if (index !== -1) {
            state.allProducts[index] = updatedProduct;
            state.filteredProducts = state.filteredProducts.map(p => 
                p.id === productId ? updatedProduct : p
            );
        }

        renderTable();
        showToast('Cập nhật sản phẩm thành công!', 'success');
        return true;
    } catch (error) {
        console.error('Error updating product:', error);
        showToast('Lỗi khi cập nhật sản phẩm!', 'error');
        return false;
    }
}

async function createProduct(productData) {
    try {
        const response = await fetch(ENDPOINTS.PRODUCTS, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(productData),
        });

        if (!response.ok) {
            throw new Error(`HTTP Error: ${response.status}`);
        }

        const newProduct = await response.json();
        state.allProducts.unshift(newProduct);
        state.filteredProducts = applySearch(applySort([...state.allProducts]));
        elements.totalRecords.textContent = state.allProducts.length;
        
        state.currentPage = 1;
        renderTable();
        updatePagination();
        showToast('Tạo sản phẩm thành công!', 'success');
        return true;
    } catch (error) {
        console.error('Error creating product:', error);
        showToast('Lỗi khi tạo sản phẩm!', 'error');
        return false;
    }
}

// ==================== Search & Filter Functions ====================
function applySearch(products) {
    if (!state.searchTerm.trim()) {
        return products;
    }

    return products.filter(product =>
        product.title.toLowerCase().includes(state.searchTerm.toLowerCase())
    );
}

function handleSearch(e) {
    state.searchTerm = e.target.value;
    state.currentPage = 1;
    state.filteredProducts = applySearch(applySort([...state.allProducts]));
    elements.totalRecords.textContent = state.filteredProducts.length;
    renderTable();
    updatePagination();
}

// ==================== Sort Functions ====================
function applySort(products) {
    if (!state.sortField) {
        return products;
    }

    return [...products].sort((a, b) => {
        const aValue = a[state.sortField];
        const bValue = b[state.sortField];

        if (typeof aValue === 'string') {
            return state.sortOrder === 'asc'
                ? aValue.localeCompare(bValue)
                : bValue.localeCompare(aValue);
        }

        return state.sortOrder === 'asc'
            ? aValue - bValue
            : bValue - aValue;
    });
}

function handleSort(field) {
    if (state.sortField === field) {
        state.sortOrder = state.sortOrder === 'asc' ? 'desc' : 'asc';
    } else {
        state.sortField = field;
        state.sortOrder = 'asc';
    }

    state.currentPage = 1;
    state.filteredProducts = applySort([...state.filteredProducts]);
    renderTable();
    updatePagination();
    updateSortButtons();
}

function updateSortButtons() {
    elements.sortTitle.innerHTML = '<i class="bi bi-arrow-down-up"></i>';
    elements.sortPrice.innerHTML = '<i class="bi bi-arrow-down-up"></i>';

    if (state.sortField === 'title') {
        elements.sortTitle.innerHTML = state.sortOrder === 'asc'
            ? '<i class="bi bi-arrow-up"></i>'
            : '<i class="bi bi-arrow-down"></i>';
    } else if (state.sortField === 'price') {
        elements.sortPrice.innerHTML = state.sortOrder === 'asc'
            ? '<i class="bi bi-arrow-up"></i>'
            : '<i class="bi bi-arrow-down"></i>';
    }
}

// ==================== Pagination Functions ====================
function getPaginatedData() {
    const start = (state.currentPage - 1) * state.pageSize;
    const end = start + state.pageSize;
    return state.filteredProducts.slice(start, end);
}

function updatePagination() {
    const totalPages = Math.ceil(state.filteredProducts.length / state.pageSize);
    const paginationHtml = [];

    // Previous button
    paginationHtml.push(
        `<li class="page-item ${state.currentPage === 1 ? 'disabled' : ''}">
            <a class="page-link" href="#" ${state.currentPage === 1 ? 'tabindex="-1"' : ''} 
               data-page="prev">Trước</a>
        </li>`
    );

    // Page numbers
    const maxVisiblePages = 5;
    let startPage = Math.max(1, state.currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);

    if (endPage - startPage + 1 < maxVisiblePages) {
        startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    if (startPage > 1) {
        paginationHtml.push(`<li class="page-item"><a class="page-link" href="#" data-page="1">1</a></li>`);
        if (startPage > 2) {
            paginationHtml.push(`<li class="page-item disabled"><a class="page-link" href="#">...</a></li>`);
        }
    }

    for (let i = startPage; i <= endPage; i++) {
        paginationHtml.push(
            `<li class="page-item ${i === state.currentPage ? 'active' : ''}">
                <a class="page-link" href="#" data-page="${i}">${i}</a>
            </li>`
        );
    }

    if (endPage < totalPages) {
        if (endPage < totalPages - 1) {
            paginationHtml.push(`<li class="page-item disabled"><a class="page-link" href="#">...</a></li>`);
        }
        paginationHtml.push(
            `<li class="page-item"><a class="page-link" href="#" data-page="${totalPages}">${totalPages}</a></li>`
        );
    }

    // Next button
    paginationHtml.push(
        `<li class="page-item ${state.currentPage === totalPages ? 'disabled' : ''}">
            <a class="page-link" href="#" ${state.currentPage === totalPages ? 'tabindex="-1"' : ''} 
               data-page="next">Tiếp</a>
        </li>`
    );

    elements.pagination.innerHTML = paginationHtml.join('');

    // Attach event listeners
    document.querySelectorAll('.pagination .page-link').forEach(link => {
        link.addEventListener('click', handlePaginationClick);
    });

    // Update records info
    const paginatedData = getPaginatedData();
    const start = (state.currentPage - 1) * state.pageSize + 1;
    const end = start + paginatedData.length - 1;
    elements.recordsInfo.textContent = paginatedData.length > 0
        ? `${start} - ${end}`
        : '0';
}

function handlePaginationClick(e) {
    e.preventDefault();
    const totalPages = Math.ceil(state.filteredProducts.length / state.pageSize);
    const page = e.target.dataset.page;

    if (page === 'prev') {
        state.currentPage = Math.max(1, state.currentPage - 1);
    } else if (page === 'next') {
        state.currentPage = Math.min(totalPages, state.currentPage + 1);
    } else {
        state.currentPage = parseInt(page);
    }

    renderTable();
    updatePagination();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handlePageSizeChange(e) {
    state.pageSize = parseInt(e.target.value);
    state.currentPage = 1;
    renderTable();
    updatePagination();
}

// ==================== Table Rendering ====================
function renderTable() {
    const paginatedData = getPaginatedData();

    if (paginatedData.length === 0) {
        elements.productsTableBody.innerHTML = `
            <tr>
                <td colspan="6" class="text-center py-5">
                    <i class="bi bi-inbox" style="font-size: 2rem; color: #ccc;"></i>
                    <p class="mt-2 text-muted">Không tìm thấy sản phẩm nào</p>
                </td>
            </tr>
        `;
        // Clear description cards container
        const descContainer = document.getElementById('descriptionCardsContainer');
        if (descContainer) descContainer.innerHTML = '';
        return;
    }

    const rows = paginatedData.map(product => {
        const imageUrl = product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/50';
        const truncateText = (text, length) => text && text.length > length ? text.substring(0, length) + '...' : text;
        const categoryName = product.category ? product.category.name : 'N/A';

        return `
            <tr class="product-row" data-product-id="${product.id}">
                <td>
                    <span class="badge bg-primary">#${product.id}</span>
                </td>
                <td>
                    <strong>${truncateText(product.title, 40)}</strong>
                    <div class="text-muted small mt-1" style="display: none;">${truncateText(product.description, 50) || 'Không có mô tả'}</div>
                </td>
                <td>
                    <span class="price-highlight">$${product.price.toFixed(2)}</span>
                </td>
                <td>
                    <span class="category-badge">${categoryName}</span>
                </td>
                <td>
                    <img src="${imageUrl}" alt="${product.title}" class="product-image" 
                         onerror="this.src='https://via.placeholder.com/50'">
                </td>
                <td>
                    <button class="btn btn-sm btn-primary btn-view-detail" data-product-id="${product.id}">
                        <i class="bi bi-eye"></i>
                    </button>
                </td>
            </tr>
        `;
    }).join('');

    elements.productsTableBody.innerHTML = rows;

    // Create description cards in separate container
    const descContainer = document.getElementById('descriptionCardsContainer');
    if (descContainer) {
        const descCards = paginatedData.map(product => {
            return `
                <div class="description-card" data-product-id="${product.id}">
                    <div class="description-card-header">📝 Mô Tả Chi Tiết</div>
                    <div class="description-card-content">${product.description || 'Không có mô tả'}</div>
                </div>
            `;
        }).join('');
        descContainer.innerHTML = descCards;
    }

    // Attach hover event listeners for description positioning
    document.querySelectorAll('.product-row').forEach(row => {
        const productId = row.getAttribute('data-product-id');
        const descCard = document.querySelector(`#descriptionCardsContainer .description-card[data-product-id="${productId}"]`);

        row.addEventListener('mouseenter', function(e) {
            if (descCard) {
                descCard.style.display = 'block';
            }
        });

        row.addEventListener('mousemove', function(e) {
            if (descCard && descCard.style.display === 'block') {
                let left = e.clientX + 15;
                let top = e.clientY + 15;
                
                // Adjust if card goes off-screen to the right
                if (left + 380 > window.innerWidth) {
                    left = e.clientX - 395; // Position to the left
                }
                
                // Adjust if card goes off-screen at bottom
                if (top + 220 > window.innerHeight) {
                    top = e.clientY - 220; // Position above cursor
                }
                
                descCard.style.left = left + 'px';
                descCard.style.top = top + 'px';
            }
        });

        row.addEventListener('mouseleave', function(e) {
            if (descCard) {
                descCard.style.display = 'none';
            }
        });
    });

    document.querySelectorAll('.btn-view-detail').forEach(btn => {
        btn.addEventListener('click', handleViewDetail);
    });

    document.querySelectorAll('.product-image').forEach(img => {
        img.addEventListener('click', (e) => {
            e.stopPropagation();
        });
    });
}

// ==================== Modal Functions ====================
function showDescription(e) {
    const description = e.currentTarget.title;
    if (description) {
        console.log('Description:', description);
    }
}

async function handleViewDetail(e) {
    e.preventDefault();
    const productId = e.currentTarget.dataset.productId;
    const product = state.allProducts.find(p => p.id == productId);

    if (product) {
        state.currentDetailProduct = product;
        displayProductDetail(product);
        elements.detailModal.show();
    }
}

function displayProductDetail(product) {
    const imageUrl = product.images && product.images[0] ? product.images[0] : 'https://via.placeholder.com/300';
    const categoryName = product.category ? product.category.name : 'N/A';

    const detailHtml = `
        <div class="fade-in">
            <img src="${imageUrl}" alt="${product.title}" class="detail-image" 
                 onerror="this.src='https://via.placeholder.com/300'">
            
            <div class="detail-header">
                <h3 class="mb-0">${product.title}</h3>
                <p class="mb-0 mt-2 small">ID: #${product.id}</p>
            </div>

            <div class="detail-item">
                <div class="detail-label">Giá</div>
                <div class="detail-value price-highlight" style="font-size: 1.5rem;">$${product.price.toFixed(2)}</div>
            </div>

            <div class="detail-item">
                <div class="detail-label">Danh Mục</div>
                <div class="detail-value">
                    <span class="category-badge">${categoryName}</span>
                </div>
            </div>

            <div class="detail-item">
                <div class="detail-label">Mô Tả</div>
                <div class="detail-value">${product.description || 'Không có mô tả'}</div>
            </div>

            <div class="detail-item">
                <div class="detail-label">Hình Ảnh</div>
                <div class="row">
                    ${product.images && product.images.length > 0
                        ? product.images.map((img, idx) => `
                            <div class="col-md-6 mb-2">
                                <img src="${img}" alt="Image ${idx + 1}" class="img-thumbnail" 
                                     style="width: 100%; height: 150px; object-fit: cover; cursor: pointer;"
                                     onerror="this.src='https://via.placeholder.com/150'">
                            </div>
                        `).join('')
                        : '<div class="col-12 text-muted">Không có hình ảnh</div>'
                    }
                </div>
            </div>
        </div>
    `;

    elements.detailModalBody.innerHTML = detailHtml;
}

elements.btnEditModal.addEventListener('click', () => {
    if (state.currentDetailProduct) {
        populateEditForm(state.currentDetailProduct);
        elements.detailModal.hide();
        elements.editModal.show();
    }
});

function populateEditForm(product) {
    document.getElementById('editProductId').value = product.id;
    document.getElementById('editTitle').value = product.title;
    document.getElementById('editPrice').value = product.price;
    document.getElementById('editDescription').value = product.description || '';
    document.getElementById('editCategoryId').value = product.category?.id || '';
    document.getElementById('editImages').value = JSON.stringify(product.images || []);
}

elements.btnSaveEdit.addEventListener('click', async () => {
    const productId = document.getElementById('editProductId').value;
    
    try {
        const imagesInput = document.getElementById('editImages').value;
        let images = [];
        
        if (imagesInput.trim()) {
            images = JSON.parse(imagesInput);
        }

        const productData = {
            title: document.getElementById('editTitle').value,
            price: parseFloat(document.getElementById('editPrice').value),
            description: document.getElementById('editDescription').value,
            categoryId: parseInt(document.getElementById('editCategoryId').value),
            images: images,
        };

        const success = await updateProduct(productId, productData);
        
        if (success) {
            elements.editModal.hide();
            elements.detailModal.show();
        }
    } catch (error) {
        console.error('Error parsing form:', error);
        showToast('Lỗi khi xử lý dữ liệu biểu mẫu!', 'error');
    }
});

// Create Modal
elements.btnCreate.addEventListener('click', () => {
    elements.createForm.reset();
    elements.createModal.show();
});

elements.btnSaveCreate.addEventListener('click', async () => {
    try {
        const imagesInput = document.getElementById('createImages').value;
        let images = [];
        
        if (imagesInput.trim()) {
            images = JSON.parse(imagesInput);
        }

        const productData = {
            title: document.getElementById('createTitle').value,
            price: parseFloat(document.getElementById('createPrice').value),
            description: document.getElementById('createDescription').value,
            categoryId: parseInt(document.getElementById('createCategoryId').value),
            images: images,
        };

        // Validate
        if (!productData.title || !productData.price || !productData.categoryId) {
            showToast('Vui lòng điền các trường bắt buộc!', 'warning');
            return;
        }

        const success = await createProduct(productData);
        
        if (success) {
            elements.createModal.hide();
        }
    } catch (error) {
        console.error('Error parsing form:', error);
        showToast('Lỗi khi xử lý dữ liệu biểu mẫu!', 'error');
    }
});

// ==================== Export to CSV ====================
function exportToCSV() {
    const paginatedData = getPaginatedData();

    if (paginatedData.length === 0) {
        showToast('Không có dữ liệu để xuất!', 'warning');
        return;
    }

    const headers = ['ID', 'Tên Sản Phẩm', 'Giá', 'Danh Mục', 'Mô Tả'];
    const csvContent = [
        headers.join(','),
        ...paginatedData.map(product => {
            const categoryName = product.category?.name || 'N/A';
            const description = (product.description || '').replace(/,/g, ';');
            return [
                product.id,
                `"${product.title.replace(/"/g, '""')}"`,
                product.price.toFixed(2),
                `"${categoryName}"`,
                `"${description}"`
            ].join(',');
        })
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `products_${new Date().getTime()}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    showToast('Xuất CSV thành công!', 'success');
}

// ==================== Event Listeners ====================
elements.searchInput.addEventListener('input', handleSearch);
elements.pageSize.addEventListener('change', handlePageSizeChange);
elements.sortTitle.addEventListener('click', () => handleSort('title'));
elements.sortPrice.addEventListener('click', () => handleSort('price'));
elements.btnExportCsv.addEventListener('click', exportToCSV);

// ==================== Initialization ====================
document.addEventListener('DOMContentLoaded', () => {
    fetchProducts();
});
