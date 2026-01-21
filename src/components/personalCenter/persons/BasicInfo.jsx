import React, { Component } from "react";
import { history } from "../../../App";
import api from "../../../fetch/fetch";
import { GETSERIALIZE } from "../../../request/request";
import UploadCover from "./../../common/UploadCover";
import UploadButton from "./../../common/UploadButton";
import { getLocalStorage, setLocalStorage } from "@/utils/commonMethod";
import "../../../style/basicInfo";

export default class BasicInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      username: "", //昵称
      email: "", //邮箱
      jobtitle: "", //职称
      department: "", //单位
      introduction: "", //个人简介
      level: "", //用户等级
      telephone: "", //手机号码
      img: "",
      avatar: "",
      research_interests: ""
    };
  }

  componentDidMount() {
    this.usercenterFn();
  }

  //基本信息
  usercenterFn = () => {
    GETSERIALIZE(api.usercenter).then(res => {
      if (res.data.code === 2000) {
        const {
          user_level,
          username,
          email,
          jobtitle,
          department,
          introduction,
          telephone,
          user_avatar,
          research_interests
        } = res.data;
        this.setState({
          level: user_level,
          username: username,
          email: email,
          jobtitle: jobtitle,
          department: department,
          introduction: introduction,
          telephone: telephone,
          research_interests: research_interests,
          avatar: user_avatar + `?random=${new Date().getTime()}`
        });
      }
    });
  };

  //修改信息
  goAmend = e => {
    history.push({
      pathname: "/backend/personWrap/amendInfo"
    });
  };

  uploadCallback = (imgType, img) => {
    this.setState({
      visible: true,
      imgType: imgType,
      localImg: img
    });
  };

  cancelFn = () => {
    this.setState({
      visible: false
    });
  };

  replaceCover = img => {
    let avatar = img + `?random=${new Date().getTime()}`;
    this.props.args.setAvatar(avatar);
    let userInfo = getLocalStorage("user_info", true);
    userInfo.user_avatar = avatar;
    setLocalStorage("user_info", userInfo);
    this.setState({
      avatar
    });
  };

  render() {
    const {
      visible,
      imgType,
      localImg,
      avatar,
      username,
      level,
      telephone,
      email,
      jobtitle,
      department,
      introduction,
      research_interests
    } = this.state;
    return (
      <div className="basic-info-box">
        {/* 基本信息 */}
        <div className="info">
          <div className="title">
            <span className="title-item1">个人中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">基本信息</span>
          </div>
          <ul>
            <li className="avator">
              <div className={`${avatar ? " show" : " hide"}`}>
                <img src={avatar} className="avator-img" />
                <div className="avator-txt">
                  <UploadButton
                    width={34}
                    height={34}
                    btnTxt="上传头像"
                    uploadCallback={this.uploadCallback}
                  />
                  {/* 更改图像 */}
                </div>
              </div>
            </li>
            <li className="information">
              <div className="info-common">
                <div className="info-left">用户昵称</div>
                <div className="info-right">
                  <span>{username}</span>
                  <img
                    src={require("../../../image/grade.png")}
                    className="grade"
                  />
                  <span className="level">{level}</span>
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">手机号码</div>
                <div className="info-right">{telephone}</div>
              </div>
              <div className="info-common">
                <div className="info-left">注册邮箱</div>
                <div className="info-right">{email ? email : "暂未绑定"}</div>
              </div>
              <div className="info-common">
                <div className="info-left">职称</div>
                <div className="info-right">
                  {jobtitle ? jobtitle : "暂未填写职位"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">单位</div>
                <div className="info-right">
                  {department ? department : "暂未填写单位"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">研究方向</div>
                <div className="info-right">
                  {research_interests ? research_interests : "暂未填写研究方向"}
                </div>
              </div>
              <div className="info-common">
                <div className="info-left">个人简介</div>
                <div className="info-right">
                  {introduction ? introduction : "暂未填写个人简介"}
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
        <UploadCover
          width={34}
          height={34}
          maxWidth={640}
          maxHeight={640}
          maxSize={1}
          localImg={localImg}
          visible={visible}
          type="avatar"
          imgType={imgType}
          btnTxt="上传头像"
          replaceCover={this.replaceCover}
          cancel={this.cancelFn}
        />
      </div>
    );
  }
}
