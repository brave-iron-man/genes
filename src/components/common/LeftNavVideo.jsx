import React, { Component } from "react";
import { Link } from "react-router-dom";
import { Menu } from "antd";
import { IconFont } from "../common/IconFontComponent";
import "../../style/leftNav";
const fontArr = [
  {
    fontSize: 16
  },
  {
    fontSize: 16
  },
  {
    fontSize: 16
  },
  {
    fontSize: 13
  }
];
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
                <IconFont
                  icon={val.icon}
                  style={{
                    ...fontArr[index],
                    marginRight: 10,
                    color:
                      this.props.props.location.pathname === `/video/${val.key}`
                        ? "#1D6AF2"
                        : "#979797"
                  }}
                />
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
