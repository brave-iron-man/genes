import React, { Component } from "react";
import { Menu } from "antd";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import "../../style/listTaskComponent";

export default class ListenTaskComponent extends Component {
  state = {
    headerArr: [
      {
        icon: "icon-wait",
        count: 0,
        class: "ltcs-ul-li-count"
      },
      {
        icon: "icon-success2",
        count: 0,
        class: "ltcs-ul-li-count"
      },
      {
        icon: "icon-fail1",
        count: 0,
        class: "ltcs-ul-li-count"
      }
    ]
  };
  render() {
    // const { arr, status } = this.props;
    let { headerArr } = this.state;
    let {};
    return (
      <div className="listen-task-component-style">
        <ul className="lt-component-style-ul">
          {headerArr.map((item, index) => (
            <li className="ltc-style-ul-li" key={item.icon}>
              <IconFontSymbol icon={item.icon} style={{ fontSize: 16 }} />
              <span className={item.class}>{item.count}</span>
            </li>
          ))}
        </ul>
      </div>
    );
  }
}
