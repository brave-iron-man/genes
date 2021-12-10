import React, { Component } from "react";
import $ from "jquery";
import { connect } from "react-redux";
import { Input, Icon, Tooltip, Carousel } from "antd";
import {
  NodataComponent,
  ScreenComponent,
  ChartListComponent,
  SecondScreenComponent
} from "../common/VideosComponent";
import { SelectOwnComponent } from "../common/analysisCommon/FormComponent";
import { IconFont } from "../common/IconFontComponent";
import { handleFetchGet } from "../../request/request";
import { storageFn } from "../../utils/utils";
import api from "./../../fetch/fetch";
import { history } from "../../App";
import "../../style/chartOverview";

const listImg = require("../../image/plot_nodata.png");

class ChartOverview extends Component {
  state = {
    bannerList: [],
    show: false,
    update: false,
    recentVisible: false,
    selectChart: "all",
    searchValue: "",
    productValue: "全部",
    funClassValue: "全部",
    hotRecenValue: "count",
    recentArr: [],
    toolTypeArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "柱状图",
        checked: false
      },
      {
        value: "散点图",
        checked: false
      },
      {
        value: "线图",
        checked: false
      },
      {
        value: "面积图",
        checked: false
      },
      {
        value: "箱线图",
        checked: false
      },
      {
        value: "热图",
        checked: false
      },
      {
        value: "关系图",
        checked: false
      },
      {
        value: "饼图",
        checked: false
      },
      {
        value: "PCA",
        checked: false
      },
      {
        value: "树图",
        checked: false
      },
      {
        value: "注释类",
        checked: false
      },
      {
        value: "桑基图",
        checked: false
      },
      {
        value: "韦恩图",
        checked: false
      },
      {
        value: "富集分析",
        checked: false
      },
      {
        value: "密度图",
        checked: false
      },
      {
        value: "词云图",
        checked: false
      }
    ],
    productArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "通用",
        checked: false
      },
      {
        value: "微生物",
        checked: false
      },
      {
        value: "转录组",
        checked: false
      },
      {
        value: "单细胞",
        checked: false
      }
    ],
    hotRecentArr: [
      {
        checked: true,
        type: "count",
        icon: "icon-hot",
        title: "最热图表",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active"
      },
      {
        type: "ctime",
        checked: false,
        title: "最近更新",
        icon: "icon-time",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active"
      }
    ]
  };
  timer = null;

  componentDidMount() {
    const { dashboard } = this.props.args;
    dashboard(`tool_type=&product=&order=count`);
    dashboard(`tool_type=&product=&order=ctime`, "time");
    this.getImageList();
  }

  getImageList = () => {
    handleFetchGet("banner/carmap/?type=plot").then(res => {
      if (res.data.code === 2000) {
        this.setState(
          {
            bannerList: res.data.banner_list
          },
          () => {
            let _this = this;
            $(".top-carousel .slick-dots li").mouseenter(function () {
              _this.carousel.goTo($(this).index());
            });
          }
        );
      }
    });
  };

  // 最近使用
  recentUseList = () => {
    handleFetchGet(api.plotapply)
      .then(({ data }) => {
        this.setState({
          recentArr: data.code === 2000 ? data.data_list : [],
          recentVisible: data.code === 2000 ? !data.data_list.length : true
        });
      })
      .catch(() => {});
  };

  defaultStatusFn = arr => {
    arr.forEach((item, index) => {
      arr[index].checked = false;
    });
    arr[0].checked = true;
    return arr;
  };

  // 搜索
  plotChangeFn = e => {
    let { toolTypeArr, productArr, hotRecenValue } = this.state;
    const { dashboard } = this.props.args;
    let value = e.target.value;
    this.setState({
      searchValue: value
    });
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      clearTimeout(this.timer);
      if (value) {
        this.setState({
          productValue: "全部",
          funClassValue: "全部",
          productArr: this.defaultStatusFn(productArr),
          toolTypeArr: this.defaultStatusFn(toolTypeArr)
        });
        dashboard(`name=${value}&order=${hotRecenValue}`, "search", value);
      } else {
        dashboard(`tool_type=&product=&order=${hotRecenValue}`);
      }
    }, 1000);
  };

  // 功能类别
  funClassFn = (type, index, checked, value) => {
    let { hotRecenValue } = this.state;
    const { dashboard } = this.props.args;
    this.state[type].forEach((item, i) => {
      this.state[type][i].checked = false;
    });
    this.state[type][index].checked = !checked;
    this.setState(
      {
        searchValue: "",
        [type]: this.state[type],
        [type === "toolTypeArr" ? "funClassValue" : "productValue"]: value
      },
      () => {
        dashboard(
          `tool_type${
            this.state.funClassValue === "全部"
              ? "="
              : "=" + this.state.funClassValue
          }&product${
            this.state.productValue === "全部"
              ? "="
              : "=" + this.state.productValue
          }&order=${hotRecenValue}`
        );
      }
    );
  };

  // 最热、最近
  hotRecentFn = (index, checked, type) => {
    const { dashboard } = this.props.args;
    let {
      searchValue,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecenValue
    } = this.state;

    hotRecenValue = type;
    hotRecentArr.forEach((item, i) => {
      hotRecentArr[i].checked = false;
    });
    hotRecentArr[index].checked = true;
    this.setState({
      hotRecentArr,
      hotRecenValue
    });
    if (searchValue) {
      dashboard(`name=${searchValue}&order=${hotRecenValue}`);
    } else {
      dashboard(
        `tool_type${
          funClassValue === "全部" ? "=" : "=" + funClassValue
        }&product${
          productValue === "全部" ? "=" : "=" + productValue
        }&order=${hotRecenValue}`
      );
    }
  };

  // 去图表
  goChart = value => {
    history.push({
      pathname: "/chart/" + value
    });
  };

  carouselLeft = type => {
    this.carousel[type]();
  };

  selectChartFn = (value, name) => {
    const { dashboard } = this.props.args;
    const { searchValue, productValue, funClassValue, hotRecenValue } =
      this.state;
    this.setState({
      [name]: value
    });
    if (value === "recent") {
      this.recentUseList();
    } else {
      if (searchValue) {
        dashboard(`name=${searchValue}&order=${hotRecenValue}`);
      } else {
        dashboard(
          `tool_type${
            funClassValue === "全部" ? "=" : "=" + funClassValue
          }&product${
            productValue === "全部" ? "=" : "=" + productValue
          }&order=${hotRecenValue}`
        );
      }
    }
  };

  render() {
    const {
      recentArr,
      searchValue,
      toolTypeArr,
      productArr,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecenValue,
      bannerList,
      selectChart,
      recentVisible
    } = this.state;
    const { data, thumbsUp, showPopup, dataVisible } = this.props.args;
    let new_count = 0,
      new_arr = [];
    !!data.length &&
      data.forEach((item, index) => {
        if (item.is_new) {
          new_arr.push(index);
        }
      });
    new_count = new_arr.length;
    return (
      <div className="chart-overview">
        {bannerList.length > 0 ? (
          <div className="top-carousel">
            <div
              className="top-carousel-left"
              onClick={() => this.carouselLeft("prev")}
            >
              <Icon type="left" className="tc-left-icon" />
            </div>
            <div
              className="top-carousel-right"
              onClick={() => this.carouselLeft("next")}
            >
              <Icon type="right" className="tc-right-icon" />
            </div>
            <Carousel
              autoplay
              pauseOnDotsHover={true}
              ref={el => (this.carousel = el)}
            >
              {bannerList.map(item => {
                return (
                  <div key={item.id} onClick={() => this.goChart(item.link)}>
                    <img src={item.banner_link} />
                  </div>
                );
              })}
            </Carousel>
          </div>
        ) : null}

        {/* title */}
        <div className="title title-margin">
          {/* <span className="title-left">全部图表展示</span> */}
          <div className="title-left">
            <div
              className={`title-left-all ${
                selectChart === "all" ? " title-left-active" : ""
              }`}
              onClick={() => this.selectChartFn("all", "selectChart")}
            >
              全部图表
            </div>
            <div
              className={`title-left-recent ${
                selectChart === "recent" ? " title-left-active" : ""
              }`}
              onClick={() => this.selectChartFn("recent", "selectChart")}
            >
              最近使用
            </div>
          </div>
          <div
            className={`title-right ${selectChart === "all" ? "" : " hide"}`}
          >
            <Input
              value={searchValue}
              placeholder="搜索你想要的图表"
              onChange={this.plotChangeFn}
              className="title-right-input"
              allowClear={true}
            />
            <Icon type="search" className="title-right-icon" />
          </div>
        </div>
        <div
          className={`chart-overview-container ${
            selectChart === "all" ? "" : " hide"
          }`}
        >
          <div className="chart-overview-condition">
            <ScreenComponent
              title="图表类型"
              type="toolTypeArr"
              arr={toolTypeArr}
              fn={this.funClassFn}
            />
            <ScreenComponent
              title="产品类型"
              type="productArr"
              arr={productArr}
              fn={this.funClassFn}
              liStyle={{ marginBottom: 0 }}
            />
          </div>
          <SecondScreenComponent
            arr={hotRecentArr}
            fn={this.hotRecentFn}
            new_count={new_count}
          />
          {/* 图表列表 */}
          <ChartListComponent
            data={data}
            thumbsUp={thumbsUp}
            showPopup={showPopup}
            goChart={this.goChart}
            countIconStatus={true}
            searchValue={searchValue}
            productValue={productValue}
            funClassValue={funClassValue}
            hotRecenValue={hotRecenValue}
          />
          <NodataComponent
            type="img"
            img={listImg}
            visible={dataVisible}
            boxStyle={{ height: "calc(100% - 268px)" }}
          />
        </div>
        <div
          className={`chart-overview-recent ${
            selectChart === "recent" ? "" : " hide"
          }`}
        >
          <ChartListComponent
            data={recentArr}
            thumbsUp={thumbsUp}
            showPopup={showPopup}
            goChart={this.goChart}
          />
          <NodataComponent
            txt="暂无使用记录"
            visible={recentVisible}
            icon="icon-record_empty"
            iconStyle={{ fontSize: 200 }}
          />
        </div>
      </div>
    );
  }
}

const mapStateToProps = state => {
  return {
    data: state.menuData.data || []
  };
};

export default connect(mapStateToProps)(ChartOverview);
