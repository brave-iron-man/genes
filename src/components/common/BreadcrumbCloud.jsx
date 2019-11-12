import React, { Component } from "react";
import { Breadcrumb } from "antd";
// 面包屑
const BreadcrumbCloud = props => {
  return (
    <Breadcrumb separator=">">
      {props.data.map((item, index) => (
        <Breadcrumb.Item
          key={item}
          onClick={() => props.breadcrumbFn(props.index, index)}
          className={`${
            props.data.length == 1 || props.data.length - 1 == index
              ? ""
              : "breadcrumb-hover"
          }`}
        >
          {item.fname}
        </Breadcrumb.Item>
      ))}
    </Breadcrumb>
  );
};
export default BreadcrumbCloud;
