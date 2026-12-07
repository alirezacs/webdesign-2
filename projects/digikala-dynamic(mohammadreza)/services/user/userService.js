import { API_URL } from "../../database/API_URL.js"
import axios from '../../node_modules/axios/dist/esm/axios.js'

const entityName = "user"

// Fetch All Users
export const getAllUsers = async () => {
    const response = await axios.get(API_URL + entityName);
    return response.data;
}

// Login Action
export const login = async credentials => {
    // Fetch All Users
    const users = await getAllUsers();
    
    // Find User
    const user = users.find(user => user.phone === credentials.phone);
    if(!user) return { status: false, message: "User Not Found!" }
    
    // Store User in Localstorage
    localStorage.setItem('user', JSON.stringify(user))

    // Check Password
    return user.password !== credentials.password
        ? { status: false, message: "Password Is Invalid" }
        : { status: true, message: "You Logged In" }
}

// Register Action
export const register = async userData => {
    // Fetch Users
    const users = await getAllUsers();

    // Check Unique Email and Phone
    const existsUser = users.find(user => {
        return user.email === userData.email || user.phone === userData.phone
    });
    if(existsUser) return { status: false, message: "Email or Phone Already Exists." }
    
    // Store User in Database
    const response = await axios.post(API_URL + entityName, userData);
    if(response.status === 201 || response.status === 200)
        return { status: true, message: "Your Account Created Succesfully!" }
    else
        return { status: false, message: "Failed to Create Account!" }
    
}

// Me
export const me = () => {
    const user = JSON.parse(localStorage.getItem('user'));
    if(!user) window.location.href = '../auth/index.html';
    return user;
}

// Logout
export const logout = () => {
    localStorage.removeItem('user');
    window.location.href = '../views/auth/index.html';
}