// Memória do Carrinho de Compras
let cart = [];

// Função para adicionar produto
function addToCart(id, name, price) {
    const existingItem = cart.find(item => item.id === id);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: id,
            name: name,
            price: price,
            quantity: 1
        });
    }
    updateCartDisplay();
}

// Controla quantidades
function changeQuantity(id, delta) {
    const item = cart.find(item => item.id === id);
    if (!item) return;

    item.quantity += delta;

    if (item.quantity <= 0) {
        removeItem(id);
    } else {
        updateCartDisplay();
    }
}

// Remove produto
function removeItem(id) {
    cart = cart.filter(item => item.id !== id);
    updateCartDisplay();
}

// Atualiza o carrinho em tempo real
function updateCartDisplay() {
    const cartItemsContainer = document.getElementById('cart-items');
    
    if (cart.length === 0) {
        cartItemsContainer.innerHTML = '<p class="empty-cart-text">Seu carrinho está vazio. Adicione um lanche cowboy!</p>';
        document.getElementById('cart-subtotal').innerText = 'R$ 0,00';
        document.getElementById('cart-total').innerText = 'R$ 0,00';
        return;
    }

    cartItemsContainer.innerHTML = '';
    let subtotal = 0;

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;

        const itemHtml = `
            <div class="cart-item">
                <div class="cart-item-info">
                    <div class="cart-item-name">${item.name}</div>
                    <div class="cart-item-price">R$ ${item.price.toFixed(2)}</div>
                </div>
                <div class="cart-item-controls">
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, -1)">-</button>
                    <span class="cart-item-qty">${item.quantity}</span>
                    <button class="qty-btn" onclick="changeQuantity(${item.id}, 1)">+</button>
                    <button class="remove-btn" onclick="removeItem(${item.id})"><i class="fa-solid fa-trash"></i></button>
                </div>
            </div>
        `;
        cartItemsContainer.insertAdjacentHTML('beforeend', itemHtml);
    });

    document.getElementById('cart-subtotal').innerText = `R$ ${subtotal.toFixed(2)}`;
    document.getElementById('cart-total').innerText = `R$ ${subtotal.toFixed(2)}`;
}

// Alternar grupo de troco se a forma de pagamento for dinheiro
function toggleTroco() {
    const payment = document.getElementById('payment-method').value;
    const changeGroup = document.getElementById('change-group');

    if (payment === 'Dinheiro') {
        changeGroup.classList.remove('hidden');
    } else {
        changeGroup.classList.add('hidden');
    }
}

// Enviar o Pedido pelo WhatsApp
function sendOrder() {
    if (cart.length === 0) {
        alert('Seu carrinho está vazio! Adicione algum lanche antes de finalizar o seu pedido.');
        return;
    }

    // Validação dos dados do formulário
    const clientName = document.getElementById('client-name').value.trim();
    const street = document.getElementById('address-street').value.trim();
    const number = document.getElementById('address-number').value.trim();
    const neighborhood = document.getElementById('address-neighborhood').value.trim();
    const complement = document.getElementById('address-complement').value.trim();
    const reference = document.getElementById('address-reference').value.trim();
    const payment = document.getElementById('payment-method').value;
    const change = document.getElementById('change-value').value.trim();

    if (!clientName || !street || !number || !neighborhood) {
        alert('Por favor, preencha todos os campos obrigatórios (*) para o endereço de entrega.');
        return;
    }

    // Calcula o valor final
    let total = 0;
    let itemsText = '';

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        itemsText += `- ${item.quantity}x ${item.name} (R$ ${item.price.toFixed(2)} cada)\n`;
    });

    // Formatação da Mensagem para Envio
    let message = `🤠 *NOVO PEDIDO - COWBOY LANCHES* 🤠\n\n`;
    message += `👤 *Cliente:* ${clientName}\n`;
    message += `📍 *Endereço:* ${street}, Nº ${number}\n`;
    message += `🏡 *Bairro:* ${neighborhood}\n`;
    
    if (complement) {
        message += `ℹ️ *Complemento:* ${complement}\n`;
    }
    if (reference) {
        message += `🧭 *Referência:* ${reference}\n`;
    }
    
    message += `\n📦 *Itens do Pedido:*\n${itemsText}`;
    message += `\n💵 *Total:* R$ ${total.toFixed(2)}\n`;
    message += `💳 *Pagamento:* ${payment}`;

    if (payment === 'Dinheiro' && change) {
        message += ` (Levar troco para ${change})`;
    }

    message += `\n\n⏳ *Por favor, confirme e inicie a preparação do meu pedido!*`;

    // Converte para link e abre no WhatsApp
    const phone = '5593984057107'; // Substitua pelo número da sua lanchonete
    const url = `https://api.whatsapp.com/send?phone=${phone}&text=${encodeURIComponent(message)}`;
    
    window.open(url, '_blank');
}