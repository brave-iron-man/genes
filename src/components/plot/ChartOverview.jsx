import React, { Component } from "react";
import { Input, Icon, Carousel, Dropdown } from "antd";
import {
  NodataComponent,
  ScreenComponent,
  ChartListComponent,
  SecondScreenComponent
} from "@component/common/VideosComponent";
import {
  ChartOverDropdown,
  CloudBannerCarousel
} from "@component/common/plotCommon/PlotComponent";
import { IconFontSymbol } from "@component/common/IconFontComponent";
import { handleFetchGet, handleFetchPut } from "../../request/request";
import {
  toolTypeArr,
  productArr,
  hotRecentArr,
  pageSize20,
  couldBannerList
} from "@util/commonData";
import { debounceOther } from "@util/tableMethods";
import { storageFn } from "@util/utils";
import { history } from "../../App";
import bannerApi from "@api/common";
import api from "@api/fetch";
import "@style/chartOverview";

// 小工具路由前缀
const routePrefix = "/chart/";
let timer = null;

class ChartOverview extends Component {
  state = {
    carouselIndex: 0,

    data: [],
    bannerList: couldBannerList,
    recentUseArr: [],

    searchValue: "",
    inputCarouselList: [
      "曼哈顿图",
      "基因密度图",
      "可变宽柱状图",
      "UpSet图",
      "交互热图柱状图"
    ],
    inputfocus: false,

    productValue: "全部",
    funClassValue: "全部",
    hotRecentValue: "count",

    toolTypeArr,
    productArr,
    hotRecentArr,

    ...pageSize20
  };

  inputRef = React.createRef(null);

  componentDidMount() {
    const { page, pageSize } = this.state;
    this.getChart(`order=count&page=${page}&page_size=${pageSize}`);
    this.getImageList();
    if (storageFn("token")) {
      this.recentUseList();
    }
    this.inputCarouselChange();
  }

  componentWillUnmount() {
    clearInterval(timer);
  }

  // 获取小工具数据
  getChart = (params) => {
    handleFetchGet(`${api.dashboard}?${params}`).then((res) => {
      if (res.status == 200) {
        this.setState({
          data: res.data
        });
      }
    });
  };

  // 获取banner
  getImageList = () => {
    handleFetchGet(`${bannerApi.banner}?type=plot`).then((res) => {
      if (res.data.code === 2000) {
        this.setState({
          bannerList: res.data.banner_list
        });
        // this.preloadBanner(res.data.banner_list);
      }
    });
  };

  // 最近使用
  recentUseList = () => {
    handleFetchGet(api.plotapply).then(({ data }) => {
      this.setState({
        recentUseArr: data.code === 2000 ? data.data_list : []
      });
    });
  };

  preloadBanner = (arr) => {
    let count = 0;
    for (let i = 0; i < arr.length; i++) {
      let img = new Image();
      img.src = arr[i].banner_link;
      img.onload = () => {
        ++count;
        if (count === arr.length - 1) {
          this.setState({
            bannerList: arr
          });
        }
      };
    }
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
        ...pageSize20,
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
      ...pageSize20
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

  // 点赞
  thumbsUpFn = (params, search) => {
    handleFetchPut(`${api.thumbs_up}?${search}`, params).then((res) => {
      this.setState({
        data: res.status === 200 ? res.data : []
      });
    });
  };

  defaultStatusFn = (arr) => {
    arr.forEach((item, index) => {
      arr[index].checked = false;
    });
    arr[0].checked = true;
    return arr;
  };

  getData = debounceOther((args) => {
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

  // input搜索
  searchChange = (e) => {
    if (e.type === "blur") {
      this.inputCarouselChange();
    } else {
      clearInterval(timer);
      if (e.type === "change" || e.type === "click") {
        let searchValue = e.target.value;
        this.setState({
          searchValue
        });
        this.getData(searchValue);
        // 清空时无法判断是一次性清空还是回退键清空，故把这两种清空归为一类都重新聚焦
        if (!searchValue) {
          this.inputRef.current.input.focus();
        }
      }
    }
  };

  // button搜索
  searchBtnFn = debounceOther(() => {
    clearInterval(timer);
    let { inputCarouselList, carouselIndex, searchValue } = this.state;
    let value = searchValue || inputCarouselList[carouselIndex];
    if (!searchValue) {
      this.setState({
        searchValue: value
      });
    }
    this.getData(value);
  });

  // 去图表
  goChart = (value) => {
    history.push({
      pathname: routePrefix + value
    });
  };

  // 手动切换轮播
  carouselChange = (type) => {
    this.carousel[type]();
  };

  // 绑定轮播ref
  carouselRefChange = (el) => {
    this.carousel = el;
  };

  // 最近使用组件
  menuBox = () => {
    let { recentUseArr } = this.state;
    return (
      <ChartOverDropdown menuArr={recentUseArr} routeChange={this.goChart} />
    );
  };

  // input 轮播
  inputCarouselChange = () => {
    let { inputCarouselList, carouselIndex } = this.state;
    timer = setInterval(() => {
      if (carouselIndex >= inputCarouselList.length - 1) {
        carouselIndex = 0;
      } else {
        ++carouselIndex;
      }
      this.setState({
        carouselIndex
      });
    }, 3000);
  };

  render() {
    const {
      carouselIndex,
      data,
      recentUseArr,
      searchValue,
      toolTypeArr,
      productArr,
      hotRecentArr,
      productValue,
      funClassValue,
      hotRecentValue,
      bannerList,
      inputCarouselList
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
        <CloudBannerCarousel
          bannerList={bannerList}
          routeChange={this.goChart}
          carouselChange={this.carouselChange}
          carouselRefChange={this.carouselRefChange}
        />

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
          <div className="chart-overview-new-search">
            <SecondScreenComponent
              arr={hotRecentArr}
              fn={this.hotRecentFn}
              new_count={new_count}
              screenUlBoxStyle={{ marginTop: 5 }}
            />
            <Dropdown overlay={this.menuBox} disabled={!recentUseArr.length}>
              <div className="title-right">
                <IconFontSymbol
                  icon="icon-time"
                  style={{ fontSize: 17, marginLeft: 10, cursor: "pointer" }}
                />
                <Input
                  className="title-right-input"
                  allowClear={true}
                  value={searchValue}
                  ref={this.inputRef}
                  placeholder={inputCarouselList[carouselIndex]}
                  onChange={this.searchChange}
                  onBlur={this.searchChange}
                  onFocus={this.searchChange}
                />
                <button
                  className="title-right-input-button"
                  onClick={this.searchBtnFn}
                >
                  搜索
                </button>
              </div>
            </Dropdown>
          </div>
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
      </div>
    );
  }
}

export default ChartOverview;
