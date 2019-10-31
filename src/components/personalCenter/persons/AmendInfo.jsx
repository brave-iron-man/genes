import React, { Component } from "react";
import { history } from "../../../App";
import { Input, message } from "antd";
import api from "../../../fetch/fetch";
import { handleFetchPatch, GETSERIALIZE } from "../../../request/request";
import "../../../style/amendInfo";

const { TextArea } = Input;

export default class AmendInfo extends Component {
  constructor(props) {
    super(props);
    this.state = {
      address: "", //街道地址
      city: "", //城市
      country: "中国", //国家
      department: "", //单位
      district: "", //区
      email: "", //邮箱
      introduction: "", //介绍
      jobtitle: "", //职称
      province: "", //省
      telephone: "", //电话
      username: "", //昵称
      num: 0 //个人简介字数
    };
  }

  componentDidMount() {
    this.usercenterFn();
  }

  //个人信息中心
  usercenterFn = () => {
    GETSERIALIZE(api.usercenter)
      .then(res => {
        if (res.data.code === 2000) {
          this.setState({
            address: res.data.address,
            city: res.data.city,
            department: res.data.department,
            district: res.data.district,
            email: res.data.email,
            introduction: res.data.introduction,
            jobtitle: res.data.jobtitle,
            province: res.data.province,
            telephone: res.data.telephone,
            username: res.data.username
          });
        }
      })
      .catch(err => {});
  };

  // 职称
  jobFn = e => {
    this.setState({
      jobtitle: e.target.value
    });
  };

  //单位
  departmentFn = e => {
    this.setState({
      department: e.target.value
    });
  };

  // 个人简介
  introFn = e => {
    if (e.target.value.length <= 20) {
      this.setState({
        introduction: e.target.value,
        num: e.target.value.length
      });
    }
  };

  // 街道地址
  addressFn = e => {
    this.setState({
      address: e.target.value
    });
  };

  // 保存
  save = () => {
    var params = {
      jobtitle: this.state.jobtitle,
      department: this.state.department,
      introduction: this.state.introduction,
      country: this.state.country,
      province: this.state.province,
      city: this.state.city,
      district: this.state.district,
      address: this.state.address
    };
    handleFetchPatch(api.modify, params)
      .then(res => {
        if (res.data.code === 2000) {
          message.success("信息修改成功", 3, () => {
            history.push("/backend/personWrap/basicInfo");
          });
        } else {
          message.error("信息修改失败");
        }
      })
      .catch(err => {});
  };

  render() {
    return (
      <div className="amend-info-box">
        <div className="amend-info">
          <div className="title">
            <span className="title-item1">个人中心</span>
            <span className="title-item2">/</span>
            <span className="title-item3">修改信息</span>
          </div>
          {/* <div className="title">修改信息</div> */}
          <ul>
            <li>
              <div className="subtitle">昵称</div>
              <Input
                value={this.state.username}
                placeholder="昵称"
                disabled={true}
                className="in"
              />
            </li>
            <li>
              <div className="subtitle">手机号码</div>
              <Input
                value={this.state.telephone}
                placeholder="手机号码"
                disabled={true}
                className="in"
              />
            </li>
            <li>
              <div className="subtitle">注册邮箱</div>
              <Input
                value={this.state.email}
                placeholder="暂未设置邮箱"
                disabled={true}
                className="in"
              />
            </li>
            <li>
              <div className="subtitle">职称</div>
              <Input
                value={this.state.jobtitle}
                onChange={this.jobFn}
                placeholder="暂未设置职位"
                className="in"
              />
            </li>
            <li>
              <div className="subtitle">单位</div>
              <Input
                value={this.state.department}
                onChange={this.departmentFn}
                placeholder="暂未设置单位"
                className="in"
              />
            </li>
            <li>
              <div className="subtitle">个人简介</div>
              <div className="textarea-box">
                <TextArea
                  value={this.state.introduction}
                  onChange={this.introFn}
                  placeholder="暂未设置简介"
                  className="textarea"
                />
                <div className="number">{this.state.num}/20</div>
              </div>
            </li>
          </ul>
          <div className="title">联系信息</div>
          <ul>
            <li>
              <div className="subtitle">国家地区</div>
              <Input
                value={this.state.country}
                placeholder="国家地区"
                disabled={true}
                className="in"
              />
            </li>
            <li>
              <div className="subtitle">所在省市</div>
            </li>
            <li>
              <div className="subtitle">街道地址</div>
              <Input
                onChange={this.addressFn}
                value={this.state.address}
                placeholder="街道地址"
                className="in"
              />
            </li>
          </ul>
          <div onClick={this.save} className="save">
            保存
          </div>
        </div>
      </div>
    );
  }
}
