import React, { Component } from "react";
import { Input, Icon, Carousel } from "antd";
import $ from "jquery";
import {
  NodataComponent,
  ScreenComponent,
  ChartListComponent,
  SecondScreenComponent
} from "../common/VideosComponent";
import { debounceOther } from "../../utils/tableMethods";
import { handleFetchGet, handleFetchPut } from "../../request/request";
import { toolTypeArr, productArr, hotRecentArr } from "./../../utils/arraySet";
import { history } from "../../App";
import api from "./../../fetch/fetch";
import bannerApi from "./../../fetch/common";
import "../../style/chartOverview";

const naviagtionState = {
  page: 1,
  pageSize: 20
};

class ChartOverview extends Component {
  state = {
    data: [],
    bannerList: [],
    selectChart: "all",
    searchValue: "",
    productValue: "全部",
    funClassValue: "全部",
    hotRecentValue: "count",
    recentArr: [],

    toolTypeArr,
    productArr,
    hotRecentArr,

    ...naviagtionState
  };

  componentDidMount() {
    const { page, pageSize } = this.state;
    this.getChart(`order=count&page=${page}&page_size=${pageSize}`);
    // this.getChart("tool_type=&product=&order=count");
    this.getImageList();
  }

  // 获取小工具列表
  getChart = params => {
    handleFetchGet(`${api.dashboard}?${params}`).then(res => {
      if (res.status == 200) {
        this.setState({
          data: res.data
        });
      }
    });
  };

  // 获取banner
  getImageList = () => {
    handleFetchGet(`${bannerApi.banner}?type=plot`).then(({ data }) => {
      if (data.code === 2000) {
        this.setState({
          bannerList: data.banner_list
        });
      }
    });
  };

  // 最近使用
  recentUseList = () => {
    handleFetchGet(api.plotapply).then(({ data }) => {
      this.setState({
        recentArr: data.code === 2000 ? data.data_list : []
      });
    });
  };

  defaultStatusFn = arr => {
    arr.forEach((item, index) => {
      arr[index].checked = false;
    });
    arr[0].checked = true;
    return arr;
  };

  getData = debounceOther(args => {
    let { toolTypeArr, productArr, hotRecentValue } = this.state;
    if (args[0] !== "") {
      this.getChart(`name=${args[0]}&order=${hotRecentValue}`);
    } else {
      this.setState({
        productValue: "全部",
        funClassValue: "全部",
        productArr: this.defaultStatusFn(productArr),
        toolTypeArr: this.defaultStatusFn(toolTypeArr)
      });
      this.getChart(`tool_type=&product=&order=${hotRecentValue}`);
    }
  });

  // 搜索
  plotChangeFn = e => {
    this.setState({
      searchValue: e.target.value
    });
    this.getData(e.target.value);
  };

  // 功能类别
  funClassFn = (type, index, checked, value) => {
    console.log(type, index, checked, value);
    let { hotRecentValue } = this.state;
    this.state[type].forEach((item, i) => {
      this.state[type][i].checked = false;
    });
    this.state[type][index].checked = !checked;
    this.setState(
      {
        ...naviagtionState,

        searchValue: "",
        [type]: this.state[type],
        [type === "toolTypeArr" ? "funClassValue" : "productValue"]: value
      },
      () => {
        this.getChart(
          `tool_type${
            this.state.funClassValue === "全部"
              ? "="
              : "=" + this.state.funClassValue
          }&product${
            this.state.productValue === "全部"
              ? "="
              : "=" + this.state.productValue
          }&order=${hotRecentValue}`
        );
      }
    );
  };

  // 最热、最近
  hotRecentFn = (index, checked, type) => {
    let {
      searchValue,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecentValue
    } = this.state;
    console.log(index, checked, type);
    hotRecentValue = type;
    hotRecentArr.forEach((item, i) => {
      hotRecentArr[i].checked = false;
    });
    hotRecentArr[index].checked = true;
    this.setState({
      hotRecentArr,
      hotRecentValue,
      ...naviagtionState
    });
    if (searchValue !== "") {
      this.getChart(`name=${searchValue}&order=${hotRecentValue}`);
    } else {
      this.getChart(
        `tool_type${
          funClassValue === "全部" ? "=" : "=" + funClassValue
        }&product${
          productValue === "全部" ? "=" : "=" + productValue
        }&order=${hotRecentValue}`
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
    const { searchValue, productValue, funClassValue, hotRecentValue } =
      this.state;
    this.setState({
      [name]: value
    });
    if (value === "recent") {
      this.recentUseList();
    } else {
      if (searchValue) {
        this.getChart(`name=${searchValue}&order=${hotRecentValue}`);
      } else {
        this.getChart(
          `tool_type${
            funClassValue === "全部" ? "=" : "=" + funClassValue
          }&product${
            productValue === "全部" ? "=" : "=" + productValue
          }&order=${hotRecentValue}`
        );
      }
    }
  };

  // 点赞
  thumbsUpFn = (params, search) => {
    handleFetchPut(`${api.thumbs_up}?${search}`, params).then(res => {
      this.setState({
        data: res.status === 200 ? res.data : []
      });
    });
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
      hotRecentValue,
      bannerList,
      selectChart,
      data
    } = this.state;
    const { showPopup } = this.props.args;
    let new_count = 0,
      new_arr = [];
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

        {/* <div className="title title-margin">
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
        </div> */}

        {selectChart === "recent" ? (
          <div className="chart-overview-recent">
            {recentArr.length > 0 ? (
              <ChartListComponent
                data={recentArr}
                showPopup={showPopup}
                goChart={this.goChart}
              />
            ) : (
              <NodataComponent
                txt="暂无使用记录"
                visible={true}
                icon="icon-record_empty"
                iconStyle={{ fontSize: 200 }}
              />
            )}
          </div>
        ) : (
          <div className="chart-overview-container">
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
            {data.length > 0 ? (
              <ChartListComponent
                data={data}
                thumbsUp={this.thumbsUpFn}
                showPopup={showPopup}
                goChart={this.goChart}
                countIconStatus={true}
                searchValue={searchValue}
                productValue={productValue}
                funClassValue={funClassValue}
                hotRecentValue={hotRecentValue}
              />
            ) : (
              <NodataComponent
                type="img"
                img={require("../../image/plot_nodata.png")}
                visible={true}
                boxStyle={{ height: "calc(100% - 268px)" }}
              />
            )}
          </div>
        )}
      </div>
    );
  }
}

export default ChartOverview;
