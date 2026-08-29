import { configureStore } from "@reduxjs/toolkit";

import emailReducer from "../slices/email/emailSlice";

const store=configureStore({
    reducer:{
       
        emails:emailReducer
        
     
    }
})
export default store