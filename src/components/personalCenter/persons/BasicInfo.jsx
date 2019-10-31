import React, { Component } from "react";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import { GETSERIALIZE } from "../../../request/request";
import "../../../style/basicInfo";

export default class BasicInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      // avatar: '',//头像
      username: "", //昵称
      email: "", //邮箱
      jobtitle: "", //职称
      department: "", //单位
      introduction: "", //个人简介
      level: "", //用户等级
      telephone: "", //手机号码
      img:
        "http://192.168.1.196:8001/genecloud/genecloud/media/avatar/default_image/default.png"
    };
  }

  componentDidMount() {
    this.usercenterFn();
  }

  //基本信息
  usercenterFn = () => {
    GETSERIALIZE(api.usercenter)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            // avatar: res.data.user_avatar,
            level: res.data.user_level,
            username: res.data.username,
            email: res.data.email,
            jobtitle: res.data.jobtitle,
            department: res.data.department,
            introduction: res.data.introduction,
            telephone: res.data.telephone
          });
        }
      })
      .catch(err => {});
  };

  //修改信息
  goAmend = e => {
    history.push({
      pathname: "/backend/personWrap/amendInfo"
    });
  };

  render() {
    return (
      <div className="basic-info-box">
        {/* <div className="basic-info"> */}
        {/* 基本信息 */}
        <div className="info">
          <div className="title">
            <span className="title-item1">个人中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">基本信息</span>
          </div>
          {/* <div className="title">基本信息</div> */}
          <ul>
            <li className="avator">
              <div className={`${this.props.args.avatar ? " show" : " hide"}`}>
                <img
                  alt=""
                  src={this.props.args.avatar}
                  className="avator-img"
                />
                <div
                  onClick={() => this.props.args.update(2)}
                  className="avator-txt"
                >
                  更改图像
                </div>
              </div>
            </li>
            <li className="information">
              <div className="info-common">
                <div className="info-left">用户昵称</div>
                <div className="info-right">
                  <span>{this.state.username}</span>
                  <img
                    alt=""
                    src={require("../../../image/grade.png")}
                    className="grade"
                  />
                  <span className="level">{this.state.level}</span>
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">手机号码</div>
                <div className="info-right">{this.state.telephone}</div>
              </div>
              <div className="info-common">
                <div className="info-left">注册邮箱</div>
                <div className="info-right">
                  {this.state.email ? this.state.email : "暂未绑定"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">职称</div>
                <div className="info-right">
                  {this.state.jobtitle ? this.state.jobtitle : "暂未填写职位"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">单位</div>
                <div className="info-right">
                  {this.state.department
                    ? this.state.department
                    : "暂未填写单位"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">个人简介</div>
                <div className="info-right">
                  {this.state.introduction
                    ? this.state.introduction
                    : "暂未填写个人简介"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">联系地址</div>
                <div className="info-right">暂未填写地址</div>
              </div>
              <div onClick={this.goAmend} className="amend">
                修改信息
              </div>
            </li>
          </ul>
        </div>
        {/* 团队 */}
        {/* <div className="team">
          <div className="title">团队</div>
          <div className="team-list">
            <ul>
              <li>
                <img
                  src={require("../../../image/team.png")}
                  className="team-img"
                  alt=""
                />
                <span className="team-txt">华中生物小分队</span>
              </li>
            </ul>
            <img
              src={require("../../../image/add.png")}
              className="team-icon"
              alt=""
            />
          </div>
        </div> */}
        {/* </div> */}
      </div>
    );
  }
}
