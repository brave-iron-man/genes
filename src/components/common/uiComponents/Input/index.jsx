import React,{ useState, useRef } from "react";
import { Input } from "antd";
/**
 * @param {props}  
 * InputProps
 * 参数和用法与antd一样
 * 仅对原有方法重写
 */

const BaseInput = (props) => {
    const isOnComposition = useRef(false);
    const { value, onChange, ...rest } = props;
    const [currentValue, setCurrentValue] = useState(value);
 
    const handleChange = (event) => {
       const val = event.target.value;
       setCurrentValue(val);
       if (!isOnComposition.current) {
           onChange && onChange(event);
        }
     };
 
     const handleCompositionStart = (event) => {
         if (event.type === "compositionstart") {
             isOnComposition.current = true;
         }
     };
 
     const handleCompositionEnd = (event) => {
         if (event.type === "compositionend") {
             isOnComposition.current = false;
             handleChange(event);
         }
     };
 
     return (
           <Input
             value={currentValue}
             onChange={handleChange}
             onCompositionStart={handleCompositionStart}
             onCompositionEnd={handleCompositionEnd}
             {...rest}
           />
         )
 }

 BaseInput.Password = Input.Password;
 BaseInput.Group = Input.Group;
 BaseInput.Search = Input.Search;
 BaseInput.TextArea = Input.TextArea;

export default BaseInput;