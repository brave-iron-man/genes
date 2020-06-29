/*
 * @Author: wangyao
 * @Date: 2019-10-23 11:44:29
 * @Last Modified by: wangyao
 * @Last Modified time: 2020-06-28 11:26:11
 */
import React from "react";
import { Breadcrumb } from "antd";
import { history } from "./../../App";
const style = {
  base: {
    fontSize: 16,
    color: "#666",
    fontFamily: "PingFang SC"
  },
  cursor: {
    cursor: "pointer"
  },
  active: {
    fontWeight: "bold",
    color: "#333"
  }
};

const BreadcrumbOwn = props => {
  // 返回
  const goBack = index => {
    if (
      !index ||
      props.breadcrumb.length <= 2 ||
      props.breadcrumb.length === index + 1
    ) {
      return;
    } else {
      // 回退几步
      let n = props.breadcrumb.length - index - 1;
      // 根据传入的回退函数及回退n步；不包含第一个和最后一个
      // if (props.goBack && typeof props.goBack[n] === "function") {
      //   props.goBack[n]();
      //   return;
      // }
      if (props.goBack && typeof props.goBack === "function") {
        props.goBack();
        return;
      }
      history.go(-n);
    }
  };

  // 添加加粗及手形
  const active = index => {
    if (index + 1 === props.breadcrumb.length) {
      return style.active;
    } else if (
      index &&
      props.breadcrumb.length > 2 &&
      props.breadcrumb.length !== index + 1
    ) {
      return style.cursor;
    }
    return {};
  };
  return (
    <Breadcrumb style={style.base}>
      {props.breadcrumb &&
        props.breadcrumb.map((item, index) => (
          <Breadcrumb.Item
            key={item + index}
            onClick={() => goBack(index)}
            style={active(index)}
          >
            {item}
          </Breadcrumb.Item>
        ))}
    </Breadcrumb>
  );
};
export default BreadcrumbOwn;
