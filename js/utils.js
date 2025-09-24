'use strict'
toastr.options = {
    "closeButton": false,
    "debug": false,
    "newestOnTop": false,
    "progressBar": false,
    "positionClass": "toast-top-right",
    "preventDuplicates": false,
    "onclick": null,
    "showDuration": "300",
    "hideDuration": "500",
    "timeOut": "2000",
    "extendedTimeOut": "500",
    "showEasing": "swing",
    "hideEasing": "linear",
    "showMethod": "fadeIn",
    "hideMethod": "fadeOut"
}
///////////////////////////////////////////////////////////////////////////// main variables /////////////////////////////////////////////////////////////////
let users = JSON.parse(localStorage.getItem('HYMShopUsers')) || [];
let productsContainer = document.getElementById('productsContainer');
let products = JSON.parse(localStorage.getItem('HYMproducts')) || [];
let searchContainer = [];
let searchInput = document.querySelector('.search-input');
let searchBtn = document.querySelector('.searchBtn');
let searchMethod = document.getElementById('searchMethod');
let currentUser = JSON.parse(localStorage.getItem('HYMcurrentUser'));
let sidbarCart = document.getElementById('sidebar-car-container');
let cartIcon = document.getElementById('cartIcon');
let favProducts;
let cartProducts;
let logined;


function getUserData() {
    logined = JSON.parse(localStorage.getItem('loginedStatus'));
    if (logined === 1) {
        currentUser = JSON.parse(localStorage.getItem('HYMcurrentUser'));
        let targetUser = users.find(el => el.email == currentUser.email);
        favProducts = targetUser.userFavProducts;
        cartProducts = targetUser.userCartProducts;
    }
    else {
        favProducts = [];
        cartProducts = [];
    }
}
getUserData();




///////////////////////////////////////////////////////////////////////////// show products ////////////////////////////////////////////////////////////////////
function showProducts(prods) {
    getUserData();
    if (prods.length == 0) {
        productsContainer.innerHTML = 
        `
            <div class="d-flex justify-content-center align-items-center w-100 py-5 my-5">
                <p> <strong>Your favourite products list is empty! Looks like you haven’t added anything yet.Browse our products and find something you love! <a class="text-danger" href="index.html">Continue Shopping</a></p>
            </div>
        `
    }
    else {

        let arr = prods.map(el => {
            let inFav = favProducts.find(i => i.id === el.id);
            let inCart = cartProducts.find(i => i.id === el.id);
            return `
                <div class="col-12 col-sm-6 col-lg-4 product">
                    <div class="col-content shadow">
                        <div class="product-cover mb-3">
                            <img src="${el.image}" alt="" class="">
                        </div>
                        <div class="product-details mb-3 d-flex flex-column align-items-center">
                            <div class="product-details-container d-flex flex-column gap-2">
                                <span class="fs-4">${el.title.split(' ').slice(0, 3).join(' ')}</span>
                                <span class="fs-6 text-secondary">Price: ${Math.round(el.price)}$</span>
                                <span class="text-secondary fs-6">Category: ${el.category}</span>
                                <div class="purchases mt-2 d-flex gap-4 justify-content-start align-items-center">
                                    <i class="fa-solid fa-heart fs-3 ${inFav ? "text-danger" : "text-black"} favIcon" data-id="${el.id}"></i>
                                    <button class="btn ${inCart ? 'btn-danger' : 'btn-primary'} addCartBtn" data-id="${el.id}">${inCart ? 'Remove From Cart' : 'Add To Cart'}</button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `
        }).join('');
        productsContainer.innerHTML = arr;
    }
}

///////////////////////////////////////////////////////////////////////////// add to favourite & cart//////////////////////////////////////////////////////////////////
productsContainer.addEventListener('click', (e) => {
    if (localStorage.getItem('HYMcurrentUser')) {
        let productId = Number(e.target.dataset.id);
        if (!productId) {
            return;
        }
        // add to favourite
        if (e.target.classList.contains('fa-heart')) {
            let productExist = favProducts.find(el => el.id === productId);
            if (productExist) {
                favProducts = favProducts.filter(el => el.id !== productId);
                e.target.classList.add('text-black');
                e.target.classList.remove('text-danger');
                toastr['success']('product deleted from favourite list successfully');
            }
            else {
                let product = products.find(el => el.id === productId);
                favProducts.push(product);
                e.target.classList.remove('text-black');
                e.target.classList.add('text-danger');
                toastr['success']('product added to favourite list successfully');
            }
            let userToUpdate = users.find(el => el.email === currentUser.email);
            if (userToUpdate) {
                userToUpdate.userFavProducts = favProducts;
                localStorage.setItem('HYMShopUsers', JSON.stringify(users));

            }
            if (window.location.pathname.includes('favProducts')) {
                showProducts(favProducts);
            }
        }

        // add to cart
        if (e.target.classList.contains('addCartBtn')) {
            let productExist = cartProducts.find(el => el.id === productId);
            if (productExist) {
                cartProducts = cartProducts.filter(el => el.id !== productId);
                e.target.classList.add('btn-primary');
                e.target.classList.remove('btn-danger');
                e.target.innerHTML = 'add to Cart';
                toastr['success']('product deleted from cart list successfully');
            }
            else {
                let product = products.find(el => el.id === productId);
                cartProducts.push(product);
                e.target.classList.remove('btn-primary');
                e.target.classList.add('btn-danger');
                e.target.innerHTML = 'remove from Cart';
                toastr['success']('product added to cart list successfully');
            }
            localStorage.setItem('HYMcartProducts', JSON.stringify(cartProducts));
            let userToUpdate = users.find(el => el.email === currentUser.email);
            if (userToUpdate) {
                userToUpdate.userCartProducts = cartProducts;
                localStorage.setItem('HYMShopUsers', JSON.stringify(users));
            }
            showCartProducts();

        }
    }
    else {
        let myModal = document.getElementById('login-modal');
        let modal = new bootstrap.Modal(myModal);
        modal.show();
    }
})

/////////////////////////////////////////////////////////////// search function ///////////////////////////////////////////////////////////////
function search(){
    if (searchMethod.value === 'SbN') {
        searchContainer = products.filter(el => el.title.toLowerCase().includes(searchInput.value.toLowerCase()));
    }
    if (searchMethod.value === 'SbC') {
        searchContainer = products.filter(el => el.category.toLowerCase().includes(searchInput.value.toLowerCase()));
    }
    showProducts(searchContainer);
}
searchBtn.addEventListener('click', () => {
    search();
})

searchInput.addEventListener('keydown', (e)=>{    
    if (e.key === 'Enter') {
        search();
    }
})


/////////////////////////////////////////////////////////////// user accounting ////////////////////////////////////////////////////////////////////////////////
// reg-variables
let regUsernameInput = document.getElementById('registeration-username');
let regEmailInput = document.getElementById('registeration-email');
let regPasswordInput = document.getElementById('registeration-password');
// login-variables
let loginEmailInput = document.getElementById('login-email');
let loginPasswordInput = document.getElementById('login-password');

// event delegation
document.addEventListener('click', (e) => {
    ///////////////////// registeratio method  /////////////////////////
    if (e.target && e.target.id === 'registeration-btn') {
        let usernameTaken = users.find(user => user.username === regUsernameInput.value);
        let emailTaken = users.find(user => user.email === regEmailInput.value);
        let emailREGX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
        let passwordREGEX = /^(?=.*\d)(?=.*[a-z])(?=.*[A-Z])(?=.*[a-zA-Z]).{8,}$/;
        if (usernameTaken) {
            toastr['error']('this username is already taken, try another one');
            return;
        }
        else if (emailTaken) {
            toastr['error']('this email is already taken, try another one');
            return;
        }
        else if (!emailREGX.test(regEmailInput.value)) {
            toastr['error']('Invalid email format. Please use a valid email like: name@example.com');
        }
        else if (!passwordREGEX.test(regPasswordInput.value)) {
            toastr['error']('Invalid password format. Please use a valid password like: Testing193!');
        }
        if (!usernameTaken && !emailTaken && emailREGX.test(regEmailInput.value) && passwordREGEX.test(regPasswordInput.value)) {
            let newUser = {
                username: regUsernameInput.value,
                email: regEmailInput.value,
                password: regPasswordInput.value,
                userFavProducts: [],
                userCartProducts: []
            }
            users.push(newUser);
            localStorage.setItem('HYMShopUsers', JSON.stringify(users));
            let myModal = document.getElementById('registeration-modal');
            let modal = bootstrap.Modal.getInstance(myModal);
            modal.hide();
            toastr['success']('Registration successful! Enjoy exploring our shop.');
        }
    }
    ///////////////////// login method  /////////////////////////
    else if (e.target && e.target.id === 'login-btn') {
        let userExist = users.find(user => user.email === loginEmailInput.value && user.password === loginPasswordInput.value);
        if (userExist) {
            localStorage.setItem('HYMcurrentUser', JSON.stringify(userExist));
            logined = 1;
            localStorage.setItem('loginedStatus', JSON.stringify(logined));
            currentUser = JSON.parse(localStorage.getItem('HYMcurrentUser'));
            showProducts(products);
            toastr['success'](`Login successful! Welcome back, ${currentUser.username}`);
            handleUI();
        }
        else {
            toastr['error'](`Login faild, please try again with valid data`);
            return;
        }
        let myModal = document.getElementById('login-modal');
        let modal = bootstrap.Modal.getInstance(myModal);
        modal.hide();
    }
    ///////////////////// logout method  /////////////////////////
    else if (e.target && e.target.id === 'header-logout-btn') {
        localStorage.removeItem('HYMcurrentUser');
        logined = 0;
        localStorage.setItem('loginedStatus', JSON.parse(logined));
        showProducts(products);
        if (window.location.pathname.includes('favProducts.html')) {
            window.location.href = 'index.html';
        }
        toastr['success'](`You’ve been logged out successfully.`);
        handleUI();
    }
})


// show cart products 
function showCartProducts() {
    getUserData();
    if (cartProducts.length == 0) {
        sidbarCart.innerHTML = 
        `
            <div class="d-flex justify-content-center align-items-center w-100 ">
                <p> <strong>Your cart is empty! Looks like you haven’t added anything yet.Browse our products and find something you love! <a class="text-danger" href="index.html">Continue Shopping</a></p>
            </div>
        `
    }
    else{

        let arr = cartProducts.map(pr => {
            return `
                <div class="product border-bottom m-auto py-4 px-0 d-flex flex-column gap-3">
                    <div class="product-info d-flex flex-row justify-content-between">
                        <span>${pr.title.split(' ').slice(0, 3).join(' ')}</span>
                        <p>Price: ${Math.round(pr.price)}$</p>
                    </div>
                    <div class="products-quntity d-flex gap-3">
                        <label class="form-label">quantity</label>
                        <input type="range" class="form-range" data-id="${pr.id}" min="1" max="20" value="1">
                        <output id="range-output">1</output>
                    </div>
                    <button class="btn btn-success">Buy</button>
                </div>
            `
        }).join('');
        sidbarCart.innerHTML = arr;
    }
}
showCartProducts();

/////////////////////////////////////////////////////////////// update price ///////////////////////////////////////////////////////////////
sidbarCart.addEventListener('input', (e) => {
    if (e.target.classList.contains('form-range')) {
        getUserData();
        e.target.nextElementSibling.innerHTML = e.target.value;
        let productId = Number(e.target.dataset.id);
        let product = cartProducts.find(pr => pr.id === productId);
        let parent = e.target.closest('.product');
        parent.querySelector('p').innerHTML = `Price: ${Math.round(product.price * e.target.value)}$`;
    }
})


/////////////////////////////////////////////////////////////// show cart ///////////////////////////////////////////////////////////////
let sidebarCartSection = document.getElementById('sidebar-cart');
cartIcon.addEventListener('click', () => {
    sidebarCartSection.classList.toggle('appear-cart');
    cartIcon.classList.toggle('fa-xmark');
    cartIcon.classList.toggle('text-white');
    cartIcon.classList.toggle('fa-cart-shopping');
    cartIcon.classList.toggle('text-danger');
    
    if (document.getElementById('profile-container').classList.contains('appear-profile-container')) {
        document.getElementById('profile-container').classList.remove('appear-profile-container');
    }
})


/////////////////////////////////////////////////////////////// show profile ///////////////////////////////////////////////////////////////
const userProfileIcon = document.getElementById('user-profile-icon');
userProfileIcon.addEventListener('click', ()=>{
    const profileContainer = document.getElementById('profile-container');
    profileContainer.classList.toggle('appear-profile-container');
    if (sidebarCartSection.classList.contains('appear-cart')) {
        sidebarCartSection.classList.remove('appear-cart');
        cartIcon.classList.toggle('fa-xmark');
        cartIcon.classList.toggle('text-white');
        cartIcon.classList.toggle('fa-cart-shopping');
        cartIcon.classList.toggle('text-danger');
    }
})


/////////////////////////////////////////////////////////////// handle UI ///////////////////////////////////////////////////////////////
function handleUI() {
    if (localStorage.getItem('HYMcurrentUser')) {
        document.getElementById('header-login-btn').classList.add('d-none');
        document.getElementById('header-registeration-btn').classList.add('d-none');
        document.getElementById('header-logout-btn').classList.remove('d-none');
        document.getElementById('favProducts-link').classList.remove('d-none');
        sidebarCartSection.classList.remove('d-none');
        cartIcon.classList.remove('d-none');
        document.getElementById('username').classList.remove('d-none');
        document.getElementById('username').innerHTML = `HI, ${currentUser.username}`
    }
    else {
        document.getElementById('header-login-btn').classList.remove('d-none');
        document.getElementById('header-registeration-btn').classList.remove('d-none');
        document.getElementById('header-logout-btn').classList.add('d-none');
        document.getElementById('favProducts-link').classList.add('d-none');
        document.getElementById('profile-container').classList.remove('appear-profile-container');
        sidebarCartSection.classList.add('d-none');
        cartIcon.classList.add('d-none');
        document.getElementById('username').classList.add('d-none');
    }
}
handleUI();
