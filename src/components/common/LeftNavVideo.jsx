import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Menu } from "antd";
import { history } from "../../App";
import { IconFont } from "../common/IconFontComponent";
import { fontTransform } from "../../utils/utils";
import "../../style/leftNav";

class LeftNavVideo extends Component {
  render() {
    return (
      <div className="left-nav-video">
        <div className="ln-video-portrait">
          <div className="lnv-portrait-wrap">
            <img
              src={require("../../image/account.png")}
              alt="图片"
              className="lnv-portrait-img"
            />
            <div className="lnv-portrait-txt">psnbiao</div>
          </div>
        </div>
        {/* 图表工具总览 */}
        <Menu
          mode="inline"
          // theme="dark"
          className="ln-video-menu"
          selectedKeys={[this.props.props.location.pathname]}
        >
          {this.props.backendRoutes.map((val, index) => (
            <Menu.Item key={`/video/${val.key}`} className="lnv-menu-item">
              <Link
                to={`/video${val.path}`}
                style={{
                  color: "#fff",
                  display: "flex",
                  paddingLeft: "20px"
                }}
              >
                {/* <IconFont
                  icon={fontTransform[val.plot_en_name]}
                  style={{ fontSize: 26, marginRight: 10 }}
                /> */}
                <span className="ln-video-txt">{val.name}</span>
              </Link>
            </Menu.Item>
          ))}
        </Menu>
      </div>
    );
  }
}

export default LeftNavVideo;
