import { me } from "../../../services/user/userService.js";
window.onload = () => {
    const user = me();
    
    document.getElementById('welcome').innerText = `Welcome to Dashboard ${user.full_name}`
    
}