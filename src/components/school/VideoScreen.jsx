import React, { Component } from "react";
import { message, Spin } from "antd";
import HomeNav from "../../components/home/HomeNav";
import LeftFloatBox from "./../common/LeftFloatBox";
import {
  SingleVideo,
  ScreenComponent,
  SecondScreenComponent,
  VideoNodataComponent,
  VideoSearchComponent
} from "../common/VideosComponent";
import api from "../../fetch/cloudClass";
import {handleFetchGet,  handleFetchPostJson } from "../../request/request";
import "../../style/videoScreen";

// 筛选事件
const changeChecked = (arr, type, index) => {
  if (
    !arr ||
    Object.prototype.toString.call(arr) !== "[object Array]" ||
    !arr.length
  )
    return;

  arr.map((item, i) => {
    arr[i].checked = false;
  });
  arr[index].checked = true;
  return { [type]: arr };
};

// 筛选字段
const screenParamsFn = (
  searchValue,
  product,
  course,
  charge,
  secondScreen,
  page
) => {
  if (!product || !course || !charge || !secondScreen) return;
  let params = {};
  let proIndex = product.findIndex((item, i) => item.checked === true);
  let couIndex = course.findIndex((item, i) => item.checked === true);
  let chaIndex = charge.findIndex((item, i) => item.checked === true);
  let secIndex = secondScreen.findIndex((item, i) => item.checked === true);
  // params[secondScreen[secIndex].type] = "desc";
  params.order_fileds = secondScreen[secIndex].type;
  params.order_regulation = "desc";
  params.page = page;
  if (proIndex) {
    params.product_type = product[proIndex].value;
  }
  if (couIndex) {
    params.class_type = course[couIndex].value;
  }
  if (chaIndex) {
    params.pay_type = charge[chaIndex].free;
  }
  if (searchValue) {
    params.video_name = searchValue;
  }
  return params;
};

export default class VideoScreen extends Component {
  state = {
    productTitle: "产品类型",
    productArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "微生物群落多样性组成谱分析",
        checked: false
      },
      {
        value: "真核有参转录组分析",
        checked: false
      },
    ],
    courseTitle: "课程类型",
    courseArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "云端实战",
        checked: false
      },
      {
        value: "分析解读",
        checked: false
      },
      {
        value: "案例解析",
        checked: false
      },
      {
        value: "QIIME2",
        checked: false
      }
    ],
    chargeTitle: "付费类型",
    chargeArr: [
      {
        value: "全部",
        checked: true
      },
      {
        value: "免费",
        free: true,
        checked: false
      },
      {
        value: "付费",
        free: false,
        checked: false
      }
    ],
    secondScreenArr: [
      {
        icon: "icon-jinqi",
        title: "近期好课",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active",
        // class: "ss-li-txt",
        // activeClass: "ss-li-txt-active",
        checked: true,
        type: "launch_time"
      },
      {
        icon: "icon-remen1",
        title: "最热视频",
        class: "ssc-style-li-txt",
        activeClass: "sscs-li-txt-active",
        // class: "ss-li-txt",
        // activeClass: "ss-li-txt-active",
        checked: false,
        type: "page_view"
      }
    ],
    videoList: [],
    page: 1,
    pageSize: 16,
    total: 0,
    emptyBool: false,
    searchValue: ""
  };

  componentDidMount() {
    this.productList();
    this.videoListFn({
      page: 1,
      order_fileds: "launch_time",
      order_regulation: "desc"
    });
  }

  componentWillUnmount() {
    clearTimeout(this.timer);
  }

   // 产品列表
   productList = () => {
    handleFetchGet(api.product_list)
      .then(res => {
        let arr = [
          {
            value: "全部",
            checked: true 
           }
        ];
        if (res.data.code === 2000) {
          res.data.product_list.forEach(item => {
            arr.push(
              {
               value: item,
               checked: false 
              }
            )
          })
          this.setState({
            productArr: arr
          })
        }
      })
      .catch(err => {});
  };

  // 视频列表
  videoListFn = params => {
    handleFetchPostJson(`${api.video_list}`, { ...params })
      .then(({ data }) => {
        if (data.code === 2000) {
          this.setState({
            total: data.count,
            videoList: data.video_list,
            emptyBool: data.video_list.length ? false : true
          });
        } else {
          message.error(data.message);
        }
      })
      .catch(err => {});
  };

  // 搜索
  searchChange = e => {
    let params = {};
    let value = e.target.value;
    if (value.length > 16) return;
    let { productArr, secondScreenArr, courseArr, chargeArr } = this.state;
    clearTimeout(this.timer);
    this.timer = setTimeout(() => {
      params = screenParamsFn(
        value,
        productArr,
        courseArr,
        chargeArr,
        secondScreenArr,
        1
      );
      this.videoListFn(params);
    }, 500);
    this.setState({
      page: 1,
      searchValue: value
    });
  };

  // 筛选条件事件
  screenFn = (type, index) => {
    let { secondScreenArr, searchValue } = this.state;
    this.state[type][index].checked = true;
    this.setState({
      page: 1,
      ...changeChecked(this.state[type], type, index)
    });
    this.videoListFn(
      screenParamsFn(
        searchValue,
        this.state.productArr,
        this.state.courseArr,
        this.state.chargeArr,
        secondScreenArr,
        1
      )
    );
  };

  // 二级筛选条件事件
  secondScreenFn = index => {
    const {
      secondScreenArr,
      productArr,
      courseArr,
      chargeArr,
      searchValue
    } = this.state;
    secondScreenArr.forEach((item, i) => {
      secondScreenArr[i].checked = false;
    });
    secondScreenArr[index].checked = true;
    this.setState({
      page: 1,
      secondScreenArr
    });
    this.videoListFn(
      screenParamsFn(
        searchValue,
        productArr,
        courseArr,
        chargeArr,
        secondScreenArr,
        1
      )
    );
  };

  // 分页
  paginationChange = (page, pageSize) => {
    let {
      searchValue,
      secondScreenArr,
      productArr,
      courseArr,
      chargeArr
    } = this.state;
    this.setState({
      page
    });
    this.videoListFn(
      screenParamsFn(
        searchValue,
        productArr,
        courseArr,
        chargeArr,
        secondScreenArr,
        page
      )
    );
  };

  render() {
    let {
      productTitle,
      productArr,
      courseTitle,
      courseArr,
      chargeTitle,
      chargeArr,
      secondScreenArr,
      videoList,
      pageSize,
      total,
      emptyBool,
      searchValue
    } = this.state;
    return (
      <div className="video-screen-container">
        {/* 导航栏 */}
        <HomeNav class="class-home" isClassroom={true} isColor={true} />
        {/* 内容区 */}
        <div className="vs-container-main">
          {/* 搜索 */}
          <VideoSearchComponent
            title="全部视频类型"
            dynamicBool={true}
            inputValue={searchValue}
            placeholder="搜索你想要的视频"
            searchChange={this.searchChange}
          />
          {/* 筛选条件 */}
          <div className="vsc-main-top">
            <ScreenComponent
              title={productTitle}
              arr={productArr}
              type="productArr"
              fn={this.screenFn}
            />
            <ScreenComponent
              title={courseTitle}
              arr={courseArr}
              type="courseArr"
              fn={this.screenFn}
            />
            <ScreenComponent
              title={chargeTitle}
              arr={chargeArr}
              type="chargeArr"
              fn={this.screenFn}
            />
          </div>
          {/* 内容区 */}
          <div className="vsc-main-bottom">
            {/* 二级筛选 */}
            <div className="vsc-main-bottom-screen">
              <SecondScreenComponent
                arr={secondScreenArr}
                fn={this.secondScreenFn}
              />
            </div>
            <div className="vscm-bottom-content">
              {/* 视频列表 */}
              <div
                className={`vscm-bottom-content-data ${
                  emptyBool ? " hide" : ""
                }`}
              >
                <SingleVideo
                  arr={videoList}
                  pageSize={pageSize}
                  total={total}
                  paginationBool={videoList.length ? true : false}
                  paginationChange={this.paginationChange}
                />
              </div>
              {/* 加载 */}
              <div
                className={`vscm-bottom-content-spin ${
                  videoList.length || (!videoList.length && emptyBool)
                    ? " hide"
                    : ""
                }`}
              >
                <Spin tip="Loading..." />
              </div>
              {/* 暂无数据 */}
              <div
                className={`vscm-bottom-content-nodata ${
                  emptyBool ? "" : " hide"
                }`}
              >
                <VideoNodataComponent />
              </div>
            </div>
          </div>
        </div>
        <LeftFloatBox boxStyle={{ bottom: 150, right: 18 }} />
      </div>
    );
  }
}
