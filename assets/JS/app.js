let cl = console.log;

let cartContainer = document.getElementById('cartContainer');
let cartForm = document.getElementById('cartForm');
let userId = document.getElementById('userId');
let productId = document.getElementById('productId');
let quantity = document.getElementById('quantity');
let btnsubmit = document.getElementById('btnsubmit');
let btnupdate = document.getElementById('btnupdate');
let spinner = document.getElementById('spinner');


let base_url = `https://fakestoreapi.com`
let cart_url = `${base_url}/carts`

function togglespinner() {
    spinner.classList.toggle('d-none')
}

function snakbar(msg, icon) {
    Swal.fire({
        text: msg,
        icon: icon,
        timer: 2500
    });
}

function fetchcart() {
    togglespinner()
    let xhr = new XMLHttpRequest()
    xhr.open('GET', cart_url, true)
    xhr.send(null)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)
            cl(res)
            createcarts(res)
            togglespinner()
        }
    }
}
fetchcart()

//read
function createcarts(arr) {
    let result = ""

    arr.forEach(cart => {

        let productList = ""
        cart.products.forEach(p => {
            productList += `
                            <li  class = "list-group-item">
                            Product ID: ${p.productId} | Qty: ${p.quantity}
                            </li>
                        `
        })

        result += `

                        <div class="col-md-4 mb-4" id="${cart.id}">
                            <div class="card shadow h-100">
                                <div class="card-body">
                                    <h5>Cart ID : ${cart.id}</h5>
                                    <p>User : ${cart.userId}</p>
                                    <ul class = "list-group">
                                        ${productList}
                                    </ul>
                                </div>
                                <div class="card-footer d-flex justify-content-between">
                                    <button class="btn btn-warning btn-sm" onclick="onEdit(this)">
                                        Edit
                                    </button>
                                    <button class="btn btn-danger btn-sm" onclick="onRemove(this)">
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>

                        `

    })

    cartContainer.innerHTML = result
}

//create
function onsubmitcart(eve) {
    eve.preventDefault()
    let obj = {
        userId: userId.value,
        date: new Date(),
        products: [
            {
                productId: productId.value,
                quantity: quantity.value
            }
        ]
    }

    cartForm.reset()

    let post_url = `${base_url}/carts`

    togglespinner()
    let xhr = new XMLHttpRequest()
    xhr.open('POST', post_url, true)
    xhr.send(JSON.stringify(obj))
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)

            let card = document.createElement('div')
            card.className = `col-md-4 mb-4`
            card.id = res.id
            card.innerHTML = `
                            <div class="card shadow h-100">
                                <div class="card-body">
                                    <h5>Cart ID : ${res.id}</h5>
                                    <p>User : ${obj.userId}</p>
                                    <ul class = "list-group">
                                        <li class = "list-group-item">
                                            Product ID: ${obj.products[0].productId} | Qty: ${obj.products[0].quantity}
                                        </li>
                                    </ul>
                                </div>
                                <div class="card-footer d-flex justify-content-between">
                                    <button class="btn btn-warning btn-sm" onclick="onEdit(this)">
                                        Edit
                                    </button>
                                    <button class="btn btn-danger btn-sm" onclick="onRemove(this)">
                                        Delete
                                    </button>
                                </div>
                            </div>
            `

            cartContainer.append(card);
            togglespinner()
            snakbar(`The item is Added successfully...`, 'success')
        } else {
            snakbar(`Something Went wrong...`, 'error')
        }
    }
}

//remove
function onRemove(eve) {
    let remove_id = eve.closest('.col-md-4').id
    Swal.fire({
        title: "Are you sure do you want to delete this cart..",
        showCancelButton: true,
        confirmButtonText: "Remove",
    }).then((result) => {
        if (result.isConfirmed) {
            let remove_url = `${base_url}/carts/${remove_id}`

            togglespinner()
            let xhr = new XMLHttpRequest()
            xhr.open('DELETE', remove_url, true)
            xhr.send(null)
            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status <= 299) {
                    let res = JSON.parse(xhr.response)

                    eve.closest('.col-md-4').remove()
                    togglespinner()
                    snakbar(`The item is removed successfully...`, 'success')
                } else {
                    togglespinner()
                    snakbar(`Something went wrong...`, 'error')
                }
            }
        }
    });
}

//edit
function onEdit(eve) {
    let edit_id = eve.closest('.col-md-4').id
    localStorage.setItem('edit_id', edit_id)
    let edit_url = `${base_url}/carts/${edit_id}`

    togglespinner()
    let xhr = new XMLHttpRequest()
    xhr.open('GET', edit_url, true)
    xhr.send(null)
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)

            userId.value = res.userId
            productId.value = res.products[0].productId
            quantity.value = res.products[0].quantity

            btnsubmit.classList.add('d-none')
            btnupdate.classList.remove('d-none')

            togglespinner()
        } else {
            togglespinner()
            snakbar(`Something went wrong..`, 'error')
        }
    }
}

//update
function onupdateitem(eve) {
    let update_id = localStorage.getItem('edit_id')
    localStorage.removeItem('edit_id');

    let updated_obj = {
        userId: userId.value,
        date: new Date(),
        products: [
            {
                productId: productId.value,
                quantity: quantity.value
            }
        ]
    }

    let update_url = `${base_url}/carts/${update_id}`

    togglespinner()
    let xhr = new XMLHttpRequest()
    xhr.open('PATCH', update_url, true)
    xhr.send(JSON.stringify(updated_obj))
    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            let res = JSON.parse(xhr.response)

            cartForm.reset()

            let card = document.getElementById(update_id)
            card.innerHTML = `
                            <div class="card shadow h-100">
                                <div class="card-body">
                                    <h5>Cart ID : ${update_id}</h5>
                                    <p>User : ${updated_obj.userId}</p>
                                    <ul class = "list-group">
                                        <li  class = "list-group-item">
                                            Product ID: ${updated_obj.products[0].productId} | Qty: ${updated_obj.products[0].quantity}
                                        </li>
                                    </ul>
                                </div>
                                <div class="card-footer d-flex justify-content-between">
                                    <button class="btn btn-warning btn-sm" onclick="onEdit(this)">
                                        Edit
                                    </button>
                                    <button class="btn btn-danger btn-sm" onclick="onRemove(this)">
                                        Delete
                                    </button>
                                </div>
                            </div>
            `

            btnsubmit.classList.remove('d-none')
            btnupdate.classList.add('d-none')

            togglespinner()
            snakbar(`The item with id ${update_id} is updated successfully..`, 'success')
        }
        else {
            togglespinner()
            snakbar('something went wrong..', 'error')
        }
    }

}



cartForm.addEventListener('submit', onsubmitcart)
btnupdate.addEventListener('click', onupdateitem)
