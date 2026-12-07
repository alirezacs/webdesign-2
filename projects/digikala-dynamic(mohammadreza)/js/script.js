import { API_URL } from "../database/API_URL.js";
import { logout, me } from '../services/user/userService.js'

window.onload = () => {
    const user = me();
    if(!user){
        document.getElementById('user').innerHTML = `
            <i class="fa-regular fa-bell" style="color: rgb(50, 50, 50); font-size: 20px;"></i>

                <a href="./views/auth/index.html" class="register_button">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="color: rgb(50, 50, 50);"></i>
                    <p>ورود | ثبت نام</p>
                </a>

                <i class="fa-solid fa-cart-shopping" style="color: rgb(50, 50, 50);"></i>
        `
    }else{
        document.getElementById('user').innerHTML = `
            <button id="logout">
            logout
            </button>
            <a href="./views/dashboard/index.html" class="register_button">
                    <i class="fa-solid fa-arrow-right-to-bracket" style="color: rgb(50, 50, 50);"></i>
                    <p>${user.full_name}</p>
            </a>
            <i class="fa-solid fa-cart-shopping" style="color: rgb(50, 50, 50);"></i>
        `
    }

    document.getElementById('logout').addEventListener('click', e => {
        logout();
    })
}