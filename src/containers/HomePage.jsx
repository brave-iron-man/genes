import React, { Component } from "react";
import { history } from "../App";
import { Carousel, Popover, Icon, Modal } from "antd";
import {
  IconFont,
  IconFontSymbol
} from "../components/common/IconFontComponent";
import HomeNav from "../components/home/HomeNav";
import { handleFetchGet } from "../request/request";
import { homeScreen } from "../utils/utils";
import $ from "jquery";
import api from "./../fetch/fetch";
// import "./../utils/wxLogin.js";
import "../style/home";
const new_project = require("../image/new-project.png");
const consultArr = [
  {
    type: "symbol",
    icon: "icon-phone",
    title: "咨询热线",
    txt: "4009-202-898",
    size: {
      fontSize: 18
    }
  },
  {
    type: "txt",
    icon: "mail",
    title: "联系邮箱",
    txt: "gc_support@personalbio.cn",
    size: {
      fontSize: 16
    }
  },
  {
    type: "img",
    icon: "scan",
    title: "扫码关注",
    size: {
      fontSize: 16
    }
  }
];

const routeObj = {
  chart: "/chart/",
  cloudClassroom: "/cloudClassroom",
  analysis: "/analysis/diversityAnalysis",
  transcriptome: "/analysis/transcriptome"
};

const singleCube = [
  {
    id: "2",
    route: "/chart/BoxPlot",
    style: {},
    img: require("./../image/2.gif"),
    transform: "rotateY(90deg) translateZ(-300px)"
  },
  {
    id: "3",
    route: "/chart/ComDensityPlot",
    style: {},
    img: require("./../image/3.gif"),
    transform: "rotateY(-90deg) translateZ(-300px)"
  },
  {
    id: "4",
    route: "/chart/InteStripBarplot",
    style: {},
    img: require("./../image/4.svg"),
    // img: require("./../image/4.jpg"),
    transform: "rotateY(180deg) translateZ(-400px)"
    // transform: "rotateY(180deg) translateZ(-400px)"
  },
  {
    id: "5",
    route: "/chart/ErrorBarplot",
    style: {},
    img: require("./../image/5.gif"),
    // img: require("./../image/5.jpg"),
    transform: "rotateX(90deg) translateZ(-170px)"
    // transform: "rotateX(90deg) translateZ(-190px)"
  },
  {
    id: "6",
    route: "/chart/CorPlot",
    style: {},
    img: require("./../image/6.jpg"),
    transform: "rotateX(-90deg) translateZ(-190px)"
  },
  {
    id: "7",
    route: "/chart/RDA",
    style: { visibility: "hidden" },
    img: require("./../image/7.jpg"),
    transform: "rotateY(180deg) translateZ(305px)"
  }
];
const moreCube = [
  {
    alt: "7",
    img: require("./../image/7.jpg"),
    transform: "translateY(-60px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "2",
    img: require("./../image/2.gif"),
    transform:
      "translateX(-145px) translateY(-60px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "6",
    img: require("./../image/6.jpg"),
    transform:
      "translateX(145px) translateY(-60px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "4",
    img: require("./../image/4.svg"),
    // img: require("./../image/4.jpg"),
    transform: "translateY(50px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "5",
    img: require("./../image/5.gif"),
    // img: require("./../image/5.jpg"),
    transform:
      "translateX(-145px) translateY(50px) translateZ(-340px) scale(0.5)"
  },
  {
    alt: "3",
    img: require("./../image/3.gif"),
    transform:
      "translateX(145px) translateY(50px) translateZ(-340px) scale(0.5)"
  }
];
class HomePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false
    };
  }
  componentDidMount() {
    // var obj = new WxLogin({
    //   self_redirect: true,
    //   id: "wx-login-container",
    //   appid: "wxbdc5610cc59c1631",
    //   scope: "snsapi_login",
    //   redirect_uri: "https%3A%2F%2Fpassport.yhd.com%2Fwechat%2Fcallback.do",
    //   state: "3d6be0a4035d839573b04816624a415e",
    //   style: "black"
    // });
    // setInterval(() => {
    //   handleFetchGet(api.wx_login)
    //     .then(res => {
    //       console.log(res);
    //     })
    //     .catch(err => {});
    // }, 1000);
    // 第一个banner下的按钮有hover效果
    $(".carousel0").css("z-index", "99");
    // handleFetchGet("trans/trans_tag/").then(res => {
    //   if (res && res.data.code === 2000) {
    //     if (sessionStorage.getItem("isDisplay") === "true") {
    //       this.setState({
    //         visible: false
    //       });
    //     } else {
    //       this.setState({
    //         visible: res.data.tag
    //       });
    //       sessionStorage.setItem("isDisplay", "true");
    //     }
    //   } else {
    //     this.setState({
    //       visible: false
    //     });
    //   }
    // });
    homeScreen();
  }

  // 去图表总览
  goChart = value => {
    history.push(routeObj[value]);
  };

  //按钮可以显示hover效果
  afterChange = index => {
    $(".carousel0, .carousel1,.carousel2").css("z-index", "1");
    $(".carousel" + index).css("z-index", "99");
  };

  buttonClick = route => {
    history.push(route);
  };

  render() {
    return (
      <div className="home">
        <HomeNav props={this.props} />
        <Modal
          centered
          visible={this.state.visible}
          footer={null}
          onCancel={() => {
            this.setState({
              visible: false
            });
          }}
          wrapClassName="new-modal"
          title={
            <div
              style={{
                textAlign: "left",
                fontSize: "18px",
                fontFamily: "PingFang-SC-Bold,PingFang-SC",
                fontWeight: "bold",
                color: "rgba(0,0,0,0.8)"
              }}
            >
              真核有参转录组分析系统正式上线！
            </div>
          }
          width={640}
        >
          <div className="new-project-container">
            <div className="left-content">
              <div>主要功能：</div>
              <div className="item">1. 分析内容 完整全面</div>
              <div className="item">2. 比较方案 自由调整</div>
              <div className="item">3. 图表丰富 交互炫酷</div>
              <div
                className="bottom-button"
                onClick={() => this.buttonClick("analysis/transcriptome")}
              >
                立即体验
              </div>
            </div>
            <div className="right-image">
              <img src={new_project} />
            </div>
          </div>
        </Modal>
        {/* <div
          id="wx-login-container"
          style={{
            width: 350,
            height: 350,
            background: "red"
          }}
        ></div> */}
        <div className="h-carousel-box">
          <Carousel
            autoplay
            effect="fade"
            afterChange={this.afterChange}
            className="h-carousel"
          >
            {/* <div className="h-carousel-one carousel1"> */}
            <div id="home-screen">
              <div id="home-screen-cube" className="home-screen-cube">
                {/* cube images */}
                <img
                  id="1"
                  src={require("./../image/1.jpg")}
                  className="hs-cube-face"
                  data-transform="translateZ(-400px)"
                  style={{ outline: "none !important" }}
                />
                {singleCube.map((item, index) => (
                  <div
                    key={item.id}
                    id={item.id}
                    className="hs-cube-face"
                    data-transform={item.transform}
                    style={item.style}
                  >
                    <img src={item.img} className="hsc-face-img" />
                    <div
                      className="hsc-face-btn"
                      onClick={() => this.buttonClick(item.route)}
                    >
                      立即体验
                    </div>
                  </div>
                ))}
                {/* buttons */}
                {moreCube.map((item, index) => (
                  <img
                    key={item.alt}
                    alt={item.alt}
                    src={item.img}
                    className="hs-cube-face hs-cube-button"
                    data-transform={item.transform}
                  />
                ))}
              </div>
            </div>
            <div className="h-carousel-one carousel1">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/add_copy.png")}
                    alt=""
                    className="hc-one-left-item1"
                  />
                  <div
                    className="hc-one-left-item2"
                    style={{ position: "relative", top: 8, fontSize: 24 }}
                  >
                    RDA分析、交互火山图、小提琴图、PCA图、VFDB等
                  </div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("chart")}
                    style={{ position: "relative", top: 20 }}
                  >
                    点击查看
                  </div>
                </div>
                <div style={{ position: "relative", textAlign: "right" }}>
                  <img
                    src={require("../image/new_banner.png")}
                    alt="new_banner.png"
                    style={{ width: "75%", display: "inline-block" }}
                  />
                </div>
              </div>
            </div>
            <div className="h-carousel-one carousel4">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/transcriptome_tag.png")}
                    alt="transcriptome_tag.png"
                    className="hco-left-img1"
                  />
                  <img
                    src={require("../image/transcriptome_title.png")}
                    alt="图片"
                    className="hc-one-left-item1"
                  />
                  <div className="hc-one-left-item2">
                    一键解锁精准分析，图表调整随心所欲
                  </div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("transcriptome")}
                  >
                    点击查看
                  </div>
                </div>
                <div className="hc-one-analyze hc-one-analyze-transcriptome">
                  <img
                    src={require("../image/transcriptome_two.png")}
                    alt="transcriptome_two.png"
                    className="hco-analyze-transcriptome-two"
                  />
                  <img
                    src={require("../image/transcriptome_one.gif")}
                    alt="transcriptome_one.gif"
                    className="hco-analyze-transcriptome-one"
                  />
                  <img
                    src={require("../image/transcriptome_three.png")}
                    alt="transcriptome_three.png"
                    className="hco-analyze-transcriptome-three"
                  />
                </div>
              </div>
            </div>
            <div className="h-carousel-one carousel4">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/banner_four_tag.png")}
                    alt="图片"
                    className="hco-left-img1"
                  />
                  <img
                    src={require("../image/banner_four_title.png")}
                    alt="图片"
                    className="hc-one-left-item1"
                    // className="hco-left-img2 hc-one-left-item1"
                  />
                  <div className="hc-one-left-item2">分析利器 重磅上线</div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("analysis")}
                  >
                    立即体验
                  </div>
                </div>
                <div className="hc-one-analyze">
                  <img
                    src={require("../image/banner_four.gif")}
                    className="hc-one-analyze-item1"
                    alt="图片"
                  />
                  <img
                    src={require("../image/banner_four_shadow.png")}
                    className="hco-analyze-img1"
                    alt="图片"
                  />
                </div>
              </div>
            </div>
            <div className="h-carousel-one carousel1">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/school_font.png")}
                    alt=""
                    className="hc-one-left-item1"
                    // style={{ width: "55%" }}
                  />
                  <div className="hc-one-left-item2">
                    多样化的在线知识，让学识技能更加精进
                  </div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("cloudClassroom")}
                  >
                    点击查看
                  </div>
                </div>
                <div style={{ position: "relative", textAlign: "right" }}>
                  <img
                    src={require("../image/cloud_school.png")}
                    alt="cloud_school.png"
                    style={{ width: "70%", display: "inline-block" }}
                  />
                </div>
              </div>
            </div>

            {/* <div className="h-carousel-one carousel0">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/o_shu.png")}
                    alt="o_shu.png"
                    className="hc-one-left-item1"
                  />
                  <div className="hc-one-left-item2">简单智能 形式多样</div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("chart")}
                  >
                    点击查看
                  </div>
                </div>
                <div className="hc-one-analyze">
                  <img
                    src={require("../image/banner_one.gif")}
                    alt=""
                    className="hc-one-analyze-item1"
                  />
                  <img
                    src={require("../image/banner_one_shadow.png")}
                    className="hc-one-analyze-item2"
                    alt=""
                  />
                </div>
              </div>
            </div> */}
            {/* <div className="h-carousel-one carousel1">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/P_two.png")}
                    alt=""
                    className="hc-one-left-item1"
                  />
                  <div className="hc-one-left-item2">
                    无需编程，小白也能做分析
                  </div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("chart")}
                  >
                    点击查看
                  </div>
                </div>
                <div className="hc-one-interactive">
                  <img
                    src={require("../image/banner_two.gif")}
                    className="hc-one-interactive-item1"
                    alt=""
                  />
                  <img
                    src={require("../image/banner_two_shadow.png")}
                    className="hc-one-interactive-item2"
                    alt=""
                  />
                </div>
              </div>
            </div> */}
            {/* <div className="h-carousel-one carousel2">
              <div className="h-carousel-one-child">
                <div className="hc-one-left">
                  <img
                    src={require("../image/wei.png")}
                    alt=""
                    className="hc-one-left-item1"
                  />
                  <div className="hc-one-left-item2">简单化 智能化 多样化</div>
                  <div
                    className="hc-one-left-item3"
                    onClick={() => this.goChart("analysis")}
                  >
                    点击查看
                  </div>
                </div>
                <div className="hc-one-interactive">
                  <img
                    src={require("../image/banner_3.png")}
                    className="hc-one-interactive-item1"
                    alt=""
                  /> */}
            {/* <img
                    src={require("../image/banner_two_shadow.png")}
                    className="hc-one-interactive-item2"
                    alt=""
                  /> */}
            {/* </div>
              </div>
            </div> */}
          </Carousel>
        </div>
        <div className="h-modules-box">
          <div className="h-modules-bg"></div>
          <ul className="h-modules">
            <li
              className="h-modules-item1"
              onClick={() => this.goChart("chart")}
            >
              <div>
                <img src={require("../image/map.png")} alt="" />
                <div>
                  <div className="title">云图汇</div>
                  <div className="txt">多样化的绘图服务，让科研成果</div>
                  <div className="txt">惊艳世界</div>
                </div>
              </div>
              <div className="h-hover-one"></div>
            </li>
            <li
              className="h-modules-item2"
              onClick={() => this.goChart("analysis")}
            >
              {/* <ul className="h-modules-opacity"> */}
              <div>
                <img src={require("../image/analysis.png")} alt="" />
                <div>
                  <div className="title">云分析</div>
                  <div className="txt">更简单的数据分析，让数据信息</div>
                  <div className="txt">精彩呈现</div>
                </div>
              </div>
              <div className="h-hover-one"></div>
              {/* <div className="h-hover-two">
                <div></div>
                <span>敬请期待，暂未上线</span>
              </div> */}
            </li>
            <li
              className="h-modules-item3"
              onClick={() => this.goChart("cloudClassroom")}
            >
              {/* <div className="h-modules-opacity">
                <img src={require("../image/college.png")} alt="" />
                <div>
                  <div className="title">云学院</div>
                  <div className="txt">多样化的在线知识，让学识技能</div>
                  <div className="txt">快速精进</div>
                </div>
              </div>
              <div className="h-hover-two">
                <div></div>
                <span>敬请期待，暂未上线</span>
              </div> */}
              <div>
                <img src={require("../image/college.png")} alt="" />
                <div>
                  <div className="title">云学院</div>
                  <div className="txt">多样化的在线知识，让学识技能</div>
                  <div className="txt">更加精进</div>
                </div>
              </div>
              <div className="h-hover-one"></div>
            </li>
          </ul>
          <Popover
            placement="left"
            style={{ height: 234 }}
            content={
              <ul>
                {consultArr.map((item, index) => (
                  <li key={item.title}>
                    <div style={{ display: "flex", alignItems: "center" }}>
                      {item.type === "symbol" ? (
                        <IconFontSymbol
                          icon={item.icon}
                          style={{
                            color: "#999",
                            ...item.size
                          }}
                        />
                      ) : (
                        <Icon
                          type={item.icon}
                          style={{
                            color: "#999",
                            ...item.size
                          }}
                        />
                      )}
                      <span
                        style={{
                          fontSize: 14,
                          marginLeft: 5,
                          fontFamily: "PingFang SC",
                          color: "rgba(0, 0, 0, 0.60)"
                        }}
                      >
                        {item.title}
                      </span>
                    </div>
                    {item.type === "txt" || item.type === "symbol" ? (
                      <div
                        style={{
                          fontSize: item.size,
                          marginTop: 10,
                          marginLeft: 22,
                          marginBottom: 10,
                          fontFamily: "Helvetica",
                          color: "rgba(0, 0, 0, 0.80)"
                        }}
                      >
                        {item.txt}
                      </div>
                    ) : (
                      <img
                        src={require("../image/qrcode.png")}
                        alt="二维码"
                        style={{
                          width: 70,
                          height: 70,
                          marginTop: 10,
                          marginLeft: 17
                          // marginBottom: 10
                        }}
                      />
                    )}
                  </li>
                ))}
              </ul>
            }
          >
            <div className="h-modules-consult">
              <IconFont
                icon="icon-customer_service"
                style={{ fontSize: 20, color: "#fff" }}
              />
            </div>
          </Popover>
          <div className="h-modules-bottom">
            2019-2021 genescloud.cn 版权所有
            <a
              style={{ color: "rgba(255, 255, 255, 0.8)" }}
              href="https://beian.miit.gov.cn/#/Integrated/index"
            >
              沪ICP备16045426号-2
            </a>
            <a
              style={{ color: "rgba(255, 255, 255, 0.8)" }}
              href="http://www.beian.gov.cn/portal/registerSystemInfo?spm=5176.12825654.7y9jhqsfz.111.3dbd2c4aAmpuAf&aly_as=HZpuohYS "
            >
              <img
                src={require("./../image/police.png")}
                style={{
                  width: 20,
                  marginLeft: 30,
                  marginRight: 5,
                  verticalAlign: "sub"
                }}
              />
              网安备案号: 沪公网安备 31011802003940号
            </a>
          </div>
        </div>
      </div>
    );
  }
}

export default HomePage;
