import React, { PureComponent, Component } from "react";
import { Icon, message } from "antd";
import { Link } from "react-router-dom";
import { IconFont, IconFontSymbol } from "../common/IconFontComponent";
import { history } from "../../App";
import api from "../../fetch/cloudClass";
import { handleFetchGet, handleFetchDelete } from "../../request/request";
import "../../style/videoMange";
export default class VideoMange extends Component {
  state = {
    arr: [],
    isEmpty: false
  };

  componentDidMount() {
    this.editList();
  }
  // 去播放
  goVideo = params => {
    history.push({
      pathname: "/cloudClassroom/video",
      state: {
        ...params
      }
    });
  };
  // go编辑
  goEdit = obj => {
    history.push({
      pathname: "/video/edit",
      state: {
        type: "edit",
        ...obj
      }
    });
  };

  // 新建视频
  goAdd = () => {
    history.push({
      pathname: "/video/upload",
      state: {
        type: "new"
      }
    });
  };

  // 视频列表
  editList = () => {
    handleFetchGet(api.edit_list)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            isEmpty: res.data.video_list.length ? false : true,
            arr: res.data.video_list
          });
        } else {
          message.err(res.data.message);
        }
      })
      .catch(err => {});
  };

  // 删除视频
  // 删除
  del = id => {
    // let { arr } = this.state;
    // arr.splice(index, 1);
    // this.setState({
    //   arr
    // });
    handleFetchDelete(`${api.del_videos}?video_id=${id}`)
      .then(res => {
        if (res.data.code === 2000) {
          message.success(res.data.message);
          this.editList();
        } else {
          message.error(res.data.message);
        }
      })
      .catch(err => {});
  };

  render() {
    const { arr, isEmpty } = this.state;
    return (
      <div
        className={`video-manage-component${
          isEmpty ? " video-manage-component--height" : ""
        }`}
      >
        <div className="vm-component-gray"></div>
        <div className="vm-component-content">
          <div className="vmc-content-title">视频管理</div>
          <div className={`vmc-content-nodata${isEmpty ? "" : " hide"}`}>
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
          <ul className={`vmc-content-ul${isEmpty ? " hide" : ""}`}>
            {arr.map((item, index) => (
              <li className="vmcc-ul-li" key={item.video_id}>
                <div className="vmccu-li-left">
                  <Link
                    to={{
                      pathname: `/cloudClassroom/video/single/${item.video_id}`
                    }}
                    target="_blank"
                  >
                    <div
                      className="vmccul-left-area"
                      // onClick={() => this.goVideo(item)}
                    >
                      <img
                        src={item.surface}
                        alt="videomange"
                        className="vmccull-area-img"
                      />
                      <div className="vmccull-area-time">{item.video_time}</div>
                    </div>
                  </Link>
                  <div className="vmccul-left-introduce">
                    <Link
                      to={{
                        pathname: `/cloudClassroom/video/single/${item.video_id}`
                      }}
                      target="_blank"
                    >
                      <div
                        className="vmccull-introduce-item1"
                        // onClick={() => this.goVideo(item)}
                      >
                        {item.video_name}
                      </div>
                    </Link>
                    <div className="vmccull-introduce-item2">
                      {item.video_intro}
                    </div>
                    <div className="vmccull-introduce-item3">
                      {item.launch_time}
                    </div>
                  </div>
                </div>
                <div className="vmccu-li-right">
                  <div
                    className="vmccul-right-edit"
                    onClick={() => this.goEdit(item)}
                  >
                    <IconFont icon="icon-edit" className="vmcculr-edit-icon" />
                    <span className="vmcculr-edit-txt">编辑</span>
                  </div>
                  <div
                    className="vmccul-right-del"
                    onClick={() => this.del(item.video_id)}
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
