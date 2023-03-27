import React, { Component } from "react";
import { history } from "../App";
import { Popover, Button, Tabs, Icon } from "antd";
import { Link } from "react-router-dom";

import {
  IconFont,
  IconFontSymbol
} from "../components/common/IconFontComponent";
import { handleFetchGet, handleFetchPut } from "../request/request";
import bannerApi from "@api/common";
import { storageFn } from "@util/utils";
import $ from "jquery";
import "../style/home";
import {
  HomeBannerCarousel,
  HomeConsult
} from "../components/common/plotCommon//PlotComponent";

const { TabPane } = Tabs;
let timer = null;
let timer2 = null;
let timer3 = null;

const modulesList = [
  {
    title: "云分析",
    synopsis: "更简单的数据分析，让数据信息精彩呈现",
    img: require("../image/cloud_analysis.svg"),
    path: "/analysis/overView"
  },
  {
    title: "云图汇",
    synopsis: "多样化的绘图服务，让科研成果惊艳世界",
    img: require("../image/cloud_atlas.svg"),
    path: "/chart/ChartOverview"
  },
  {
    title: "云学院",
    synopsis: "多样化的在线知识，让学识技能更加精进",
    img: require("../image/cloud_college.svg"),
    path: "/cloudClassroom"
  }
];

const distributionArr = [
  {
    title: "云分析作业量",
    num: 200000,
    img: require("../image/analytical_operation.png")
  },
  {
    title: "云图汇作业量",
    num: 200000,
    img: require("../image/drawing_operation.png")
  },
  {
    title: "云学院观看量",
    num: 200000,
    img: require("../image/video_viewing.png")
  },
  {
    title: "云平台访问量",
    num: 200000,
    img: require("../image/cloud_user.png")
  }
];

const copyrightTime = "2019-2023";

const bottomDistance = 150;
const chartCarouselBegin = 1916;
const chattCarouselEnd = 3355;
const analyseCarouselEnd = 1930;
const returnTop = 700;

let leftLoopCarousel = [1, 2, 3, 4, 5];
let rightLoopCarousel = [5, 4, 3, 2, 1];

class HomePage extends Component {
  constructor(props) {
    super(props);
    this.state = {
      visible: false,
      // productList,
      productIndex: 0,
      left: 0,
      right: 0,
      leftLoopCarousel,
      rightLoopCarousel,
      scrollState: true,
      scrollIndex: 0,
      preScrollTop: 0,
      scrollTopDis: 0,

      analyseState: false,

      analysis: {
        mainTitle: "云分析",
        subtitle: "更简单的数据分析，让数据信息精彩呈现",
        productList: [
          {
            checked: true,
            title: "微生物群落多样性组成谱分析",
            icon: "icon-microorganism",
            advantage: {
              title: "产品优势",
              details: [
                "全面覆盖二代、三代基因测序",
                "支持16S、ITS、18S功能基因",
                "基于QIIME2,突破QIIME2",
                "提供QIIME2原生qzv文件在线下载"
              ]
            },
            button: "查看详情",
            img: require("../image/microbiological_illustration.png"),
            path: "/analysis/diversityAnalysis"
          },
          {
            checked: false,
            title: "真核有参转录组分析",
            icon: "icon-transcription2",
            advantage: {
              title: "产品优势",
              details: [
                "涵盖9大全流程分析,计算分析更全面",
                "上下调分开分析，差异结果获取更灵活",
                "多软件交叉分析，差异结果分析更精准",
                "分析内容任意选，一键提交分析更便捷"
              ]
            },
            button: "查看详情",
            img: require("../image/eukaryotic_illustration.png"),
            path: "/analysis/transcriptome"
          },

          {
            checked: false,
            title: "BSA性状定位分析",
            icon: "icon-BSA1",
            advantage: {
              title: "产品优势",
              details: [
                "集合四大定位方法于一体，适用多种类型群体",
                "涵盖九大BSA生信分析模块",
                "支持自定义候选区间",
                "提供丰富专业图表类型"
              ]
            },
            button: "查看详情",
            img: require("../image/BSA_pic.png"),
            path: "/analysis/bsaAnalysis"
          },
          {
            checked: false,
            title: "单细胞浏览器",
            icon: "icon-unicellular1",
            advantage: {
              title: "产品优势",
              details: [
                "Umap图,tSNE图一键可视化",
                "自由选择目标细胞群展示",
                "marker基因随心筛选",
                "表达数据一目了然"
              ]
            },
            button: "查看详情",
            img: require("../image/monoplast_pic.png"),
            path: "/analysis/unicellularAnalysis"
          },
          {
            checked: false,
            title: "微生物宏基因组分析",
            icon: "icon-metagenome1",
            advantage: {
              title: "产品优势",
              details: [
                "涵盖14大主流功能数据库",
                "集成Reads集和Genes集数据",
                "整合多种数据库(GTDB+NCBI+RVDB)",
                "自定义创建和展示物种和功能数据集"
              ]
            },
            button: "查看详情",
            img: require("../image/metagenome _pic.png"),
            path: "/analysis/metagenome"
          }
        ],
        moreProduct: "更多产品分析 →",
        videoTitle: "对云分析产品优势进行展示",
        video:
          "https://genescloud.cn/web/video/genescloud/college.mp4  (云分析的视频链接)"
      },

      chart: {
        mainTitle: "云图汇",
        subtitle: "多样化的绘图服务，让科研成果惊艳世界",
        hotList: [
          {
            img: require("../image/clustering_analysis.jpg"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/forest_analysis.jpg"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/taxRF.png"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/visualizeNet.jpg"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/transcriptome_pca.png"),
            route: "chart/CorHeatmap"
          }
        ],
        latestList: [
          {
            img: require("../image/clustering_analysis.jpg"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/forest_analysis.jpg"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/taxRF.png"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/visualizeNet.jpg"),
            route: "chart/CorHeatmap"
          },
          {
            img: require("../image/transcriptome_pca.png"),
            route: "chart/CorHeatmap"
          }
        ]
      },

      cloudClassroom: {
        mainTitle: "云学院",
        subtitle: "多样化的在线知识，让学识技能更加精进",
        video: "https://genescloud.cn/web/video/genescloud/college.mp4"
      },

      footerList: [
        {
          title: "热门产品",
          list: [
            {
              title: "微生物多样性分析",
              path: "/analysis/diversityAnalysis"
            },
            {
              title: "真核有参转录组分析",
              path: "/analysis/transcriptome"
            },
            {
              title: "BSA性状定位",
              path: "/analysis/bsaAnalysis"
            },
            {
              title: "单细胞浏览器",
              path: "/analysis/unicellularAnalysis"
            },
            {
              title: "宏基因组分析",
              path: "/analysis/metagenome"
            }
          ]
        },
        {
          title: "热门图表",
          list: [
            {
              title: "关联热图",
              path: "chart/CorHeatmap"
            },
            {
              title: "差异检验箱线图",
              path: "chart/SigBoxplot"
            },
            {
              title: "RDA冗余分析",
              path: "chart/RDA"
            },
            {
              title: "热图",
              path: "chart/HeatMap"
            },
            {
              title: "柱状图",
              path: "chart/BarPlot"
            }
          ]
        },
        {
          title: "关于我们",
          list: [
            {
              title: "使用指南",
              path: "https://lh6249c0t5.feishu.cn/docx/TrepdC3tSoFqmTxKYiLclMsxnTr"
            },
            {
              title: "意见反馈",
              path: "/backend/mailWrap/feedbackList"
            }
          ]
        },
        {
          title: "友情链接",
          list: [
            {
              title: "派森诺生物",
              path: "http://www.personalbio.cn/#"
            }
          ]
        }
      ]
    };
    this.isFirstLoading = true;
  }

  carouselRef = React.createRef(null);

  componentDidMount() {
    this.getImageList();
    this.mouseChange();
    this.analyseCarousel();
    window.addEventListener("scroll", this.scrollChange);
  }

  componentWillUnmount() {
    clearInterval(timer);
    clearInterval(timer2);
    clearInterval(timer3);
    $(".h-section-part2-plots-top").off();
    $(".h-section-part2-plots-bottom").off();
    $(".h-section-part2-analyse ul li").off();
    window.removeEventListener("scroll", this.scrollChange);
  }

  // 鼠标事件
  mouseChange = () => {
    $(".h-section-part2-plots-top")
      .on("mouseenter", () => {
        clearInterval(timer);
      })
      .on("mouseleave", () => {
        this.leftLoopCarousel();
      });
    $(".h-section-part2-plots-bottom")
      .on("mouseenter", () => {
        clearInterval(timer2);
      })
      .on("mouseleave", () => {
        this.rightLoopCarousel();
      });

    $(".h-section-part2-analyse ul li")
      .on("mouseenter", (e) => {
        clearInterval(timer3);
        let productIndex = $(e.currentTarget).index();
        // let productListLen = this.state.productList.length;
        // if (productListLen === productIndex) return;
        this.setState({
          productIndex
        });
      })
      .on("mouseleave", () => {
        this.analyseCarousel();
      });
  };

  // 获取banner
  getImageList = () => {
    handleFetchGet(`${bannerApi.banner}?type=analysis`).then(({ data }) => {
      if (data.code === 2000) {
        this.setState({
          bannerList: data.banner_list
        });
      }
    });
  };

  // 云分析切换
  clickList = (index, value) => {
    let { productList, analysis } = this.state;
    analysis.productList.forEach((item, i) => {
      item.checked = i === index;
    });

    this.setState({
      // productList,
      analysis,
      productIndex: index
    });
  };

  // 云分析轮播
  analyseCarousel = () => {
    let { productList, productIndex, analysis } = this.state;
    clearInterval(timer3);
    timer3 = setInterval(() => {
      if (productIndex >= analysis.productList.length - 1) {
        productIndex = 0;
      } else {
        ++productIndex;
      }
      this.setState({
        productIndex
      });
    }, 3000);
  };

  // 云图汇轮播
  leftLoopCarousel = () => {
    let { left, leftLoopCarousel, chart } = this.state;
    clearInterval(timer);
    timer = setInterval(() => {
      left += 1;
      if (left > 354) {
        left = 0;
        let first = chart.hotList.splice(0, 1);
        chart.hotList.push(...first);
      }
      this.setState({
        left,
        // leftLoopCarousel,
        chart
      });
    }, 6);
  };
  rightLoopCarousel = () => {
    let { right, rightLoopCarousel, chart } = this.state;

    clearInterval(timer2);
    timer2 = setInterval(() => {
      right += 1;
      if (right > 354) {
        right = 0;
        let first = chart.latestList.splice(4, 1);
        chart.latestList.unshift(...first);
      }
      this.setState({
        right,
        // rightLoopCarousel
        chart
      });
    }, 6);
  };

  // 滚动 页面懒加载
  scrollChange = () => {
    // 在页面刷新和重新进入主页时 将滚动条位置还原为0
    if (this.isFirstLoading) {
      this.isFirstLoading = false;
      document.documentElement.scrollTop = 0;
      return;
    }

    let { scrollState, preScrollTop, scrollIndex, analyseState } = this.state;
    let scrollTop = document.documentElement.scrollTop;
    let offsetHeight = document.documentElement.offsetHeight;
    let scrollHeight = document.documentElement.scrollHeight;
    let computeDis = scrollTop + offsetHeight;

    // preScrollTop < scrollTop 防止渲染出的下面的部分 再返回上面部分时再次渲染
    if (
      scrollHeight - offsetHeight - scrollTop <= bottomDistance &&
      preScrollTop < scrollTop
    ) {
      ++scrollIndex;
      this.setState({
        scrollIndex,
        preScrollTop: scrollTop
      });
    }

    if (analyseState && computeDis < analyseCarouselEnd) {
      analyseState = false;
      this.analyseCarousel();
    } else if (!analyseState && computeDis > analyseCarouselEnd) {
      analyseState = true;
      clearInterval(timer3);
    }

    if (
      scrollState &&
      computeDis > chartCarouselBegin &&
      computeDis < chattCarouselEnd
    ) {
      scrollState = false;
      this.leftLoopCarousel();
      this.rightLoopCarousel();
    } else if (
      !scrollState &&
      (computeDis < chartCarouselBegin || computeDis > chattCarouselEnd)
    ) {
      scrollState = true;
      clearInterval(timer);
      clearInterval(timer2);
    }

    this.setState({
      analyseState,
      scrollState,
      scrollTopDis: scrollTop
    });
  };

  // 手动切换轮播
  carouselChange = (type) => {
    this.carouselRef.current[type]();
  };

  render() {
    const {
      productIndex,
      left,
      right,
      scrollIndex,
      analysis,
      chart,
      cloudClassroom,
      footerList,
      bannerList
    } = this.state;

    return (
      <div className="home">
        {/* 头部导航栏 */}
        <header className="h-header-box"></header>
        <section className="h-section-part1">
          <HomeBannerCarousel
            bannerList={bannerList}
            ref={this.carouselRef}
            carouselChange={this.carouselChange}
          />
          <div className="h-modules-box">
            <ul className="h-modules">
              {modulesList.map((item) => (
                <li className="h-modules-item2" key={item.title}>
                  <Link to={item.path}>
                    <div>
                      <img src={item.img} style={{ width: 63 }} />
                      <div>
                        <div className="title">{item.title}</div>
                        <div className="txt">{item.synopsis}</div>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="h-section-part2">
          <div className={`${scrollIndex >= 0 ? "" : " hide"}`}>
            <div className="h-section-part2-title">云分析</div>
            <div className="h-section-part2-subtitle">
              更简单的数据分析，让数据信息精彩呈现
            </div>
            <div className="h-section-part2-analyse">
              <div className="h-section-part2-analyse-list">
                <ul>
                  {analysis.productList.map((item, index) => (
                    <li
                      key={item.title}
                      icon={item.icon}
                      className={productIndex === index ? "checkedActive" : ""}
                      // className={item.checked ? "checkedActive" : ""}
                      // onClick={() => this.clickList(index, item.title)}
                    >
                      <span className="part2-icon-style">
                        <IconFont
                          icon={item.icon}
                          style={{ fontSize: 20, fontWeight: "normal" }}
                        />
                      </span>
                      {item.title}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/analysis/overView"
                  className="part2-analyse-list-more"
                >
                  <span className="part2-icon-style">
                    <IconFont
                      icon="icon-more_products"
                      style={{ fontSize: 20, fontWeight: "normal" }}
                    />
                  </span>
                  {analysis.moreProduct}
                </Link>
              </div>

              <div className="section-part2-analyse-details">
                <div className="analyse-details-left">
                  <div className="section-part2-analyse-advantage">
                    {analysis.productList[productIndex].advantage.title}
                  </div>
                  <ul>
                    {analysis.productList[productIndex].advantage.details.map(
                      (value) => (
                        <li key={value}>{value}</li>
                      )
                    )}
                  </ul>
                  <Link to={analysis.productList[productIndex].path}>
                    <div key="btn" className="analyse-advantage-button">
                      {analysis.productList[productIndex].button}
                    </div>
                  </Link>
                </div>
                <img key="img" src={analysis.productList[productIndex].img} />
              </div>
            </div>
          </div>

          <div className={`${scrollIndex >= 1 ? "" : " hide"}`}>
            <div className="h-section-part2-subtitle">
              对云分析产品优势进行展示
            </div>
            <div className="analyse-advantage-show"></div>
          </div>
          <div className={`${scrollIndex >= 2 ? "" : " hide"}`}>
            <div className="h-section-part2-title">云图汇</div>
            <div className="h-section-part2-subtitle">
              多样化的绘图服务，让科研成果惊艳世界
            </div>
            <div className="h-section-part2-plots">
              <div className="h-section-part2-plots-top">
                <ul style={{ position: "relative", left: -left }}>
                  {chart.hotList.map((item) => (
                    <Link to={item.route}>
                      <li key={item}>
                        <img src={item.img} style={{ width: "100%" }} />
                      </li>
                    </Link>
                  ))}
                </ul>
              </div>
              <div className="h-section-part2-plots-bottom">
                <ul
                  style={{
                    display: "flex",
                    justifyContent: "end",
                    position: "relative",
                    right: -right
                  }}
                >
                  {chart.latestList.map((item) => (
                    <Link to={item.route}>
                      <li key={item}>
                        <img src={item.img} style={{ width: "100%" }} />
                      </li>
                    </Link>
                  ))}
                </ul>
              </div>
              <div className="part2-plots-shadow-left"></div>
              <div className="part2-plots-shadow-right"></div>
            </div>
            <Link to="/chart/ChartOverview">
              <div className="section-part2-viewmore-button">
                <div>查看更多图表</div>
                <div>
                  <Icon type="right" />
                </div>
              </div>
            </Link>
          </div>
          <div className={`${scrollIndex >= 3 ? "" : " hide"}`}>
            <div className="h-section-part2-title">云学院</div>
            <div className="h-section-part2-subtitle">
              多样化的在线知识，让学识技能更加精进
            </div>
            <div className="h-section-part2-college">
              <video
                muted
                loop
                autoPlay
                controls
                src={cloudClassroom.video}
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              ></video>
            </div>
            <Link to="/cloudClassroom">
              <div className="section-part2-viewmore-button">
                <div>查看更多视频</div>
                <div>
                  <Icon type="right" />
                </div>
              </div>
            </Link>
          </div>
        </section>

        <div className={`${scrollIndex >= 4 ? "" : " hide"}`}>
          <section className="h-section-part3">
            <div className="h-section-part3-usedata">
              <ul>
                {distributionArr.map((item, index) => (
                  <li key={item.title}>
                    <img src={item.img} />
                    <div className="h-section-usedata-box">
                      <div className="h-section-usedata-txt">{item.title}</div>
                      <div className="h-section-usedata-data">
                        <span>{item.num}</span>个
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
            <div className="section-part3-user-login">
              <div className="section-part3-login-bg">
                <div className="section-part3-login-txt">
                  基因云免费提供100+款专业小工具，快来开启您的绘图之旅！
                </div>
                <Link to="/chart/ChartOverview">
                  <Button className="section-part3-login-button">
                    立即使用
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        </div>

        <div className={`${scrollIndex >= 5 ? "" : " hide"}`}>
          <footer className="h-footer-box">
            <div className="h-footer-list">
              <div className="h-footer-content-left">
                {footerList.map((item) => (
                  <div>
                    <div className="h-footer-title">{item.title}</div>
                    <ul>
                      {item.list.map((item) => (
                        <li
                          key={item.title}
                          className={`${
                            item.title === "意见反馈" && !storageFn("token")
                              ? "hide"
                              : ""
                          }`}
                        >
                          <a href={item.path} target="_blank">
                            {item.title}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="h-footer-content">
                <div className="h-footer-title">联系我们</div>
                <ul>
                  <li>联系电话:4009-202-898</li>
                  <li>联系邮箱:gc_support@personalbio.cn</li>
                </ul>
                <div className="h-footer-contact">
                  <div>
                    <div className="h-footer-contact-picture">
                      <img
                        src={require("../image/派森诺基因云公众号.jpg")}
                        style={{
                          width: 75,
                          height: 75
                        }}
                      />
                    </div>
                    <div className="h-footer-contact-name">基因云公众号</div>
                  </div>
                  <div>
                    <div className="h-footer-contact-picture">
                      <img
                        src={require("../image/psn_code.png")}
                        style={{
                          width: 75,
                          height: 75
                        }}
                      />
                    </div>
                    <div className="h-footer-contact-name">派森诺生物</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="home-bottom">
              {copyrightTime} 派森诺基因云 版权所有
              <a href="https://beian.miit.gov.cn/#/Integrated/index">
                沪ICP备16045426号-2
              </a>
              <a href="http://www.beian.gov.cn/portal/registerSystemInfo?spm=5176.12825654.7y9jhqsfz.111.3dbd2c4aAmpuAf&aly_as=HZpuohYS">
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
          </footer>
        </div>

        {/* 联系我们侧边栏 */}
        <HomeConsult />
      </div>
    );
  }
}

export default HomePage;
