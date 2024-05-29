import React, { Component } from "react";
import api from "../../fetch/fetch";
import { handleFetchGet } from "../../request/request";
import { getLocalStorage } from "@util/commonMethod";
import "../../style/overviewInfo";

class OverviewInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      userInfo: {},
      storage: ""
    };
  }

  componentDidMount() {
    this.setState({
      userInfo: getLocalStorage("user_info", true)
    });
    this.storageSpace();
  }

  // 存储空间
  storageSpace = () => {
    handleFetchGet(api.storage).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          storage: res.data
        });
      }
    });
  };

  render() {
    let { userInfo, storage } = this.state;
    return (
      <div className="overview">
        <div className="title">信息总览</div>
        <div className="info">
          <div className="user">
            <div className="user-item1">
              <img alt="avatar" src={userInfo.user_avatar} className="avatar" />
            </div>
            <div className="user-item2">
              <div className="name">{userInfo.username}</div>
            </div>
            <div className="user-item3">
              <div>
                <div className="all">累计签到</div>
                <div style={{ height: "27px" }}>
                  <span className="time inline-show">
                    {userInfo.user_sign_count}
                  </span>
                  <span className="day">天</span>
                </div>
              </div>
            </div>
            <div className="user-item4">
              <div className="get">已获得云贝</div>
              <div style={{ height: "27px" }}>
                <span className="amount show">{userInfo.user_yunbei}</span>
              </div>
            </div>
          </div>
          {/* 存储空间 */}
          <div className="storage">
            <div className="space">
              <div className="space-padding">
                <div className="title">存储空间</div>
                <div className="size">
                  <span className="size-item1">
                    {storage ? storage.storage.replace(/M/, "MB") : "0MB"}
                  </span>
                  <span style={{ margin: "0 5px" }}>/</span>
                  <span className="size-item3">
                    {storage ? storage.total_storage.replace(/G/, "GB") : "0GB"}
                  </span>
                </div>

                <div className="progress">
                  <div className="progress-item1">
                    <div className="progress-bottom"></div>
                    <div
                      className={`progress-start${
                        storage &&
                        parseInt(storage.percent.replace(/%/, "")) >= 100
                          ? " progress-end"
                          : ""
                      }`}
                      style={{
                        width:
                          storage &&
                          storage.percent &&
                          parseInt(storage.percent.replace(/%/, "")) >= 100
                            ? "100%"
                            : storage
                            ? storage.percent
                            : "0%"
                      }}
                    ></div>
                  </div>
                  <div className="progress-item2">
                    {storage
                      ? parseInt(storage.percent.replace(/%/, "")) >= 100
                        ? "100%"
                        : storage.percent
                      : "0.00%"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default OverviewInfo;
