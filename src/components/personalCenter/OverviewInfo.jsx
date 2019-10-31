import React, { Component } from "react";
import { history } from "../../App";
import api from "../../fetch/fetch";
import { GETSERIALIZE } from "../../request/request";
import "../../style/overviewInfo";

export default class OverviewInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      tab: 1, //推荐、应用、进展切换
      commend: [], //推荐
      apply: [], //应用
      process: [] //进展
    };
  }

  componentDidMount() {
    this.plotrecommonFn();
    this.plotapplyFn();
    this.plotprocessFn();
    this.storageSpace();
  }

  // 存储空间
  storageSpace = () => {
    GETSERIALIZE(api.storage)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            storage: res.data
          });
        }
      })
      .catch(err => {});
  };

  // 推荐、记录、进展tab
  tabTitle = index => {
    this.setState({
      tab: index
    });
  };

  //最新推荐
  plotrecommonFn = () => {
    GETSERIALIZE(api.plotrecommon)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            commend: res.data.data_list
          });
        }
      })
      .catch(err => {});
  };

  //项目记录
  plotapplyFn = () => {
    GETSERIALIZE(api.plotapply).then(res => {
      if (res.data.code === 2000) {
        this.setState({
          apply: res.data.data_list
        });
      }
    });
  };

  // 项目进展
  plotprocessFn = () => {
    GETSERIALIZE(api.plotprocess)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            process: res.data.data_list
          });
        }
      })
      .catch(err => {});
  };

  //跳转到对应的图形案例
  plotFn = val => {
    history.push({
      pathname: "/chart/" + val
    });
  };
  //去項目详情
  goProjectDetail = val => {
    history.push({
      pathname: "/backend/itemWrap/drawProjectWrap/projectDetail",
      state: {
        record: {
          plot_project_id: val.project_id,
          plot_project_state: val.plot_project_state,
          plot_type: {
            plot_en_name: val.icon_type
          }
        }
      }
    });
  };
  render() {
    return (
      <div className="overview">
        <div className="title">信息总览</div>
        {/* 信息总览 */}
        <div className="info">
          {/* 用户信息 */}
          <div className="user">
            {/* 头像 */}
            <div className="user-item1">
              <img
                alt=""
                src={this.props.args.avatar}
                className={`avatar${
                  this.props.args.avatar ? " inline-show" : " hide"
                }`}
              />
            </div>
            <div className="user-item2">
              <div className="name">{this.props.args.username}</div>
              <div
                className={`unsign${
                  this.props.args.start
                    ? this.props.args.sign
                      ? " sign show"
                      : " show"
                    : " hide"
                }`}
                onClick={this.props.args.signFn}
              >
                {this.props.args.sign ? "已签到" : "签到"}
              </div>
            </div>
            <div className="user-item3">
              <div>
                <div className="all">累计签到</div>
                <div style={{ height: "27px" }}>
                  <span
                    className={`time${
                      this.props.args.start ? " inline-show" : " hide"
                    }`}
                  >
                    {this.props.args.day}
                  </span>
                  <span className="day">天</span>
                </div>
              </div>
            </div>
            <div className="user-item4">
              <div className="get">已获得云贝</div>
              <div style={{ height: "27px" }}>
                <span
                  className={`amount${
                    this.props.args.start ? " show" : " hide"
                  }`}
                >
                  {this.props.args.money}
                </span>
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
                    {this.state.storage
                      ? this.state.storage.storage.replace(/M/, "MB")
                      : "0MB"}
                  </span>
                  <span style={{ margin: "0 5px" }}>/</span>
                  <span className="size-item3">
                    {this.state.storage
                      ? this.state.storage.total_storage.replace(/G/, "GB")
                      : "0GB"}
                  </span>
                </div>

                <div className="progress">
                  <div className="progress-item1">
                    <div className="progress-bottom"></div>
                    <div
                      className="progress-start"
                      style={{
                        width: this.state.storage && this.state.storage.percent
                      }}
                    ></div>

                    {/* <div className=""></div> */}
                    {/* <div className="progress-start"></div> */}
                  </div>
                  <div className="progress-item2">
                    {this.state.storage ? this.state.storage.percent : "0.00%"}
                  </div>
                </div>
              </div>
            </div>
            <div className="flow">
              <div className="flow-padding">
                <div className="title">数据流量</div>
                <div className="size">
                  <span className="size-item1">0</span>
                  <span className="size-item2">MB</span>/
                  <span className="size-item3">10GB</span>
                </div>
                <div className="progress">
                  <div className="progress-item1">
                    <div className="progress-bottom"></div>
                    <div className=""></div>
                    {/* <div className="progress-end"></div> */}
                  </div>
                  <div className="progress-item2">0%</div>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* 推荐、记录、进展tab */}
        <div className="tab-title">
          <div
            onClick={() => this.tabTitle(1)}
            className={`recommend-box${this.state.tab === 1 ? " active" : ""}`}
          >
            <div
              className={`recommend${
                this.state.tab === 1 ? " recommend-active" : ""
              }`}
            ></div>
            <div className="recommend-txt">
              最新推荐({this.state.commend.length})
            </div>
          </div>
          <div
            onClick={() => this.tabTitle(2)}
            className={`record-box${this.state.tab === 2 ? " active" : ""}`}
          >
            <div
              className={`record${
                this.state.tab === 2 ? " record-active" : ""
              }`}
            ></div>
            <div className="record-txt">
              应用记录({this.state.apply.length})
            </div>
          </div>
          <div
            onClick={() => this.tabTitle(3)}
            className={`project-box${this.state.tab === 3 ? " active" : ""}`}
          >
            <div
              className={`project${
                this.state.tab === 3 ? " project-active" : ""
              }`}
            ></div>
            <div className="project-txt">
              项目进展({this.state.process.length})
            </div>
          </div>
        </div>
        {/* 推荐/记录 */}
        <ul
          className={`recommend-ul clear${
            this.state.tab === 1 ? " show" : " hide"
          }`}
        >
          {this.state.commend &&
            this.state.commend.length !== 0 &&
            this.state.commend.map((val, index) => (
              <li
                onClick={() => this.plotFn(val.icon_tag)}
                className="fl recommend-li"
                key={index}
              >
                <div className="recommend-li-item1">
                  <div className="recommend-icon">
                    <div
                      className={"recommend-icon-item " + val.icon_tag}
                    ></div>
                  </div>
                  <div className="content">
                    <div className="time">
                      <div className="time-item1">{val.plot_name}</div>
                      <div className="time-item2">{val.plot_ctime}</div>
                    </div>
                    <ul className="clear fn">
                      <li className="fl fn-li fn-item1">
                        {val.plot_func_class}
                      </li>
                      <li className="fl fn-li fn-item2">{val.plot_class}</li>
                    </ul>
                    <div className="feature">{val.plot_instro}</div>
                  </div>
                </div>
                <img
                  src={require("../../image/label.png")}
                  alt=""
                  className="label"
                />
              </li>
            ))}
        </ul>
        {/* 推荐/记录 */}
        <ul
          className={`recommend-ul clear${
            this.state.tab === 2 ? " show" : " hide"
          }`}
        >
          {this.state.apply &&
            this.state.apply.length !== 0 &&
            this.state.apply.map((val, index) => (
              <li
                onClick={() => this.plotFn(val.icon_tag)}
                className="fl recommend-li"
                key={index}
              >
                <div className="recommend-li-item1">
                  <div className="recommend-icon">
                    <div
                      className={"recommend-icon-item " + val.icon_tag}
                    ></div>
                  </div>
                  <div className="content">
                    <div className="time">
                      <div className="time-item1">{val.plot_name}</div>
                      <div className="time-item2">{val.plot_ctime}</div>
                    </div>
                    <ul className="clear fn">
                      <li className="fl fn-li fn-item1">
                        {val.plot_func_class}
                      </li>
                      <li className="fl fn-li fn-item2">{val.plot_class}</li>
                    </ul>
                    <div className="feature">{val.plot_instro}</div>
                  </div>
                </div>
                {/* <img src={require('../../image/label.png')} alt="" className="label" /> */}
              </li>
            ))}
        </ul>
        {/* 项目进展 */}
        <ul
          className={`project-ul clear ${
            this.state.tab === 3 ? " show" : " hide"
          }`}
        >
          {this.state.process &&
            this.state.process.length !== 0 &&
            this.state.process.map((val, index) => (
              <li
                onClick={() => this.goProjectDetail(val)}
                className=" fl project-ul-li"
                key={index}
              >
                <div className="project-ul-li-item1">
                  编号：<span>{val.project_id}</span>
                </div>
                <div className="project-ul-li-item2">
                  <div className="project-icon">
                    <div className={"project-icon-item " + val.icon_type}></div>
                  </div>
                  <div className="content">
                    <div className="time">
                      <div className="time-item1">{val.tool_name}</div>
                      <div className="time-item2">
                        {val.plot_project_starttime}
                      </div>
                    </div>
                    <div className="progress">
                      <div className="progress-item1">
                        <div className="found-box">
                          <div className="found"></div>
                          <div className="found-txt">创建</div>
                        </div>
                        <div className="found-border"></div>
                      </div>
                      <div className="progress-item2">
                        <div className="analyze-box">
                          <div className="analyze"></div>
                          <div className="analyze-txt">分析</div>
                        </div>
                        <div className="analyze-border"></div>
                      </div>
                      <div className="progress-item3">
                        <div className="unsuccess-box">
                          <div
                            className={`${
                              val.plot_project_state === "successed"
                                ? " success"
                                : val.plot_project_state === "failed"
                                ? " fail"
                                : ""
                            }`}
                          ></div>
                          <div
                            className={`unsuccess-txt${
                              val.plot_project_state === "successed"
                                ? " success-txt"
                                : val.plot_project_state === "failed"
                                ? " fail-txt"
                                : ""
                            }`}
                          >
                            {val.plot_project_state === "successed"
                              ? "完成"
                              : val.plot_project_state === "failed"
                              ? "失败"
                              : ""}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          {/* <li className="fl new-add-box">
                        <div className="new-add">
                            <div>
                                <img src={require('../../image/new_ project.png')}  className="new-add-item1" alt=""/>
                                <div className="new-add-item2">新建项目</div>
                            </div>
                        </div>
                    </li> */}
        </ul>
        <div className="nodata-box">
          {this.state.tab === 2 && this.state.apply.length === 0 && (
            <div className="nodata-box-detail">
              <div className="top-image">
                <img src={require("../../image/nodata_record.png")} alt="" />
              </div>

              <div className="bottom-button">
                <div onClick={() => this.plotFn("")} className="btn">
                  前往应用
                </div>
              </div>
            </div>
          )}

          {this.state.tab === 3 && this.state.process.length === 0 && (
            <div className="nodata-box-detail">
              <div className="top-image">
                <img src={require("../../image/nodata_record.png")} alt="" />
              </div>

              <div className="bottom-button">
                <div className="nodata-txt">暂无记录</div>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }
}
