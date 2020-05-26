import React, { PureComponent, Component } from "react";
import { Icon } from "antd";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { history } from "../../App";
import "../../style/videoMange";
export default class VideoMange extends Component {
  state = {
    arr: [{ a: 1 }, { a: 1 }, { a: 1 }, { a: 1 }, { a: 1 }]
  };
  // 去播放
  goVideo = params => {
    history.push({
      pathname: "/cloudClassroom/video"
    });
  };
  // go编辑
  goEdit = index => {
    history.push({
      pathname: "/video/edit",
      state: {
        type: "videoMange"
      }
    });
  };
  // 删除
  del = index => {
    let { arr } = this.state;
    arr.splice(index, 1);
    this.setState({
      arr
    });
  };

  // 新建视频
  goAdd = () => {
    history.push({
      pathname: "/video/upload"
    });
  };
  render() {
    const { arr } = this.state;
    return (
      <div
        className={`video-manage-component${
          arr.length ? "" : " video-manage-component--height"
        }`}
      >
        <div className="vm-component-gray"></div>
        <div className="vm-component-content">
          <div className="vmc-content-title">视频管理</div>
          <div className={`vmc-content-nodata${arr.length ? " hide" : ""}`}>
            <div className="vmcc-nodata-wrap">
              <img
                src={require("../../image/watch_history.png")}
                alt="watch_history.png"
                className="vmccn-wrap-img"
              />
              <div className="vmccn-wrap-btn" onClick={this.goAdd}>
                新建视频
              </div>
            </div>
          </div>
          <ul className={`vmc-content-ul${arr.length ? "" : " hide"}`}>
            {arr.map((item, index) => (
              <li className="vmcc-ul-li" key={index}>
                <div className="vmccu-li-left">
                  <div
                    className="vmccul-left-area"
                    onClick={() => this.goVideo()}
                  >
                    <img
                      src={require("../../image/banner_3.png")}
                      alt="videomange"
                      className="vmccull-area-img"
                    />
                    <div className="vmccull-area-time">13:23:34</div>
                  </div>
                  <div className="vmccul-left-introduce">
                    <div
                      className="vmccull-introduce-item1"
                      onClick={() => this.goVideo()}
                    >
                      1. 序列分析序列分析序列分析序列{" "}
                    </div>
                    <div className="vmccull-introduce-item2">
                      视频的描述视频的描述视频的描述视频的描述…
                    </div>
                    <div className="vmccull-introduce-item3">
                      2020/05/21 10:33:33
                    </div>
                  </div>
                </div>
                <div className="vmccu-li-right">
                  <div
                    className="vmccul-right-edit"
                    onClick={() => this.goEdit(index)}
                  >
                    <IconFont icon="icon-edit" className="vmcculr-edit-icon" />
                    <span className="vmcculr-edit-txt">编辑</span>
                  </div>
                  <div
                    className="vmccul-right-del"
                    onClick={() => this.del(index)}
                  >
                    <IconFont icon="icon-delete" className="vmcculr-del-icon" />
                    <span className="vmcculr-del-txt">删除</span>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
}
