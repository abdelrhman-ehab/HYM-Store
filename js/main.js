'use strict'
// self invoked get data function
async function getProducts() {
    let response = await axios.get('https://fakestoreapi.com/products');
    products = response.data;
    localStorage.setItem('HYMproducts', JSON.stringify(products));
    // show data
    showProducts(products);
}
getProducts();


