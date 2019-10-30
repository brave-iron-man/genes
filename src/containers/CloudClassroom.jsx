import React, { Component } from "react";
import { history } from "../App";
import { Carousel } from "antd";
import HomeNav from "../components/home/HomeNav";
import $ from "jquery";
import "../style/cloudClassroom";

class CloudClassroom extends Component {
  constructor(props) {
    super(props);
    this.state = {};
  }
  render() {
    return (
      <div className="cloud-classroom">
        <div className="cloud-classroom-container">
          <HomeNav props={this.props} isClassroom={true} />
          <div className="top-detail">
            <div className="left-content">
              <img src={require("../image/classroom_tip1.png")} alt="" />
              <div>多样化的在线知识，让学识技能快速精进</div>
            </div>
            <div className="right-content">
              <img src={require("../image/cloud_college.png")} alt="" />
            </div>
          </div>
        </div>
        <div className="cloud-classroom-bottom">
          <div className="container-bottom">
            <div className="left-bottom">
              <span>免费专题课</span>
              <div>
                <img src={require("../image/transcription.png")} alt="" />
              </div>
            </div>
            <div className="right-bottom">
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/chart.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
              <div className="list-detail">
                <img src={require("../image/microorganism.png")} alt="" />
                <div className="div-title">微生物研究专题</div>
                <div className="div-detail">
                  <div>141人 正在学习</div>
                  <div>免费观看</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}

export default CloudClassroom;
