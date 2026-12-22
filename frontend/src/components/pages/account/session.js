// remembers who is logged in, so every page can show the right header.
import axios from 'axios';

const KEY = "harvesttech-user";

export function getUser(){
    try{
        const raw = localStorage.getItem(KEY);
        return raw ? JSON.parse(raw) : null;
    } catch{
        return null;
    }
}

export function saveUser(user){
    localStorage.setItem(KEY, JSON.stringify(user));
}

export function clearUser(){
    localStorage.removeItem(KEY);
}

export async function logout(){
    try{
        await axios.post("/logout")
    } catch(err){
        console.log("logout request failed: ", err.message);
    }
    clearUser();
}


