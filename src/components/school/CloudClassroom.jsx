import React, { Component, Fragment } from "react";
import { Icon, message, Carousel } from "antd";
import api from "../../fetch/fetch";
import HeaderNavBar from "@component/common/HeaderNavBar";
import { IconFontSymbol } from "../../components/common/IconFontComponent";
import VideoScreen from "./VideoScreen";
import { HomeBannerCarousel } from "../common/plotCommon/PlotComponent";
import { handleFetchGet } from "../../request/request";
import "../../style/cloudClassroom";

const DocList = (props) => {
  return (
    <Fragment>
      <div className="clbt-doc-icon clbt-doc-icon-container">
        <div style={{ display: "flex", alignItems: "center" }}>
          <IconFontSymbol
            icon={props.icon}
            style={{
              marginRight: 5,
              fontWeight: "normal",
              fontSize: 20,
            }}
          />
          {props.txt}
        </div>
        <span
          className={`clbt-doc-more${
            props.arr && props.arr.length ? "" : " hide"
          }`}
          onClick={() => {
            if (!localStorage.getItem("token")) {
              message.error("你还没有登录，请先登录！");
              return;
            }
            props.goDetail(
              props.txt,
              props.arr[0].doc_addr,
              props.arr[0].title
            );
          }}
        >
          查看更多&gt;
        </span>
      </div>
      {props.arr.length ? (
        <ul className="clbt-doc-ul clear">
          {props.arr.slice(0, 30).map((item, index) => (
            <li
              className="clbtd-ul-li fl"
              key={item.title}
              onClick={() => {
                if (!localStorage.getItem("token")) {
                  message.error("你还没有登录，请先登录！");
                  return;
                }
                props.goDetail(props.txt, item.doc_addr, item.title);
              }}
            >
              {item.title}
            </li>
          ))}
        </ul>
      ) : (
        <div className="clbt-doc-nodata">
          <Icon
            type="exclamation-circle"
            className="clbtd-nodata-icon"
          />
          <span className="clbtd-nodata-txt">暂无内容</span>
        </div>
      )}
    </Fragment>
  );
};

class CloudClassroom extends Component {
  constructor(props) {
    super(props);
    this.state = {
      activeKey: "1",
      img: "",
      docArr: [
        {
          icon: "icon-drawing",
          txt: "云图汇",
          arr: [],
        },
        {
          icon: "icon-analysis",
          txt: "云分析",
          arr: [],
        },
        {
          icon: "icon-classroom",
          txt: "云课堂",
          arr: [],
        },
      ],
      banner_list: [],
      recentArr: [],
      subjectArr: [],
      hotArr: [],
      recentBool: true,
      subjectBool: true,
      hotBool: true,
      sortTab: 0,
    };
  }

  carouselRef = React.createRef(null);

  plotArr = [
    {
      title: "云图汇",
      key: "云图汇",
      selectable: false,
      children: [
        {
          title: "使用帮助",
          key: "使用帮助",
          selectable: false,
          children: [],
        },
      ],
    },
  ];
  analysisArr = [
    {
      title: "云分析",
      key: "云分析",
      selectable: false,
      children: [
        {
          title: "使用帮助",
          key: "使用帮助",
          selectable: false,
          children: [],
        },
      ],
    },
  ];
  schoolArr = [
    {
      title: "云课堂",
      key: "云课堂",
      selectable: false,
      children: [
        {
          title: "使用帮助",
          key: "使用帮助",
          selectable: false,
          children: [],
        },
      ],
    },
  ];
  componentDidMount() {
    this.carmap();
    const { hash } = this.props.location;
    // this.showList();
    // this.videoListFn(
    //   {
    //     order_fileds: "launch_time",
    //     order_regulation: "desc",
    //     page: 1,
    //   },
    //   "recent"
    // );

    this.setState({
      activeKey: hash === "#key" ? "0" : "1",
    });
  }

  // 手动切换轮播
  carouselChange = (type) => {
    this.carouselRef.current[type]();
  };

  // 获取帮乐乐
  carmap = () => {
    handleFetchGet(api.carmap + "?type=college")
      .then(({ data }) => {
        if (data.code === 2000) {
          const bannerList = data.banner_list.map((item) => {
            return {
              ...item,
              img: item.banner_link,
              path: item.link,
            };
          });
          this.setState({
            banner_list: bannerList,
          });
        }
      })
      .catch((err) => {});
  };

  goBanner(path, item) {
    if (item.link_type === "video") {
      window.open(`/cloudClassroom/video/single/${item.link}`, "_blank");
    } else if (item.link_type === "subject") {
      // 专题
      window.open(`/cloudClassroom/courseDetails/${item.link}`, "_blank");
    }
  }

  render() {
    let { banner_list } = this.state;

    return (
      <div className="cloud-classroom-container">
        <HeaderNavBar
          type="school"
          background="transparent"
          width={1400}
        />
        <div className="cloud-classroom">
          <div className="cloud-classroom-top">
            <HomeBannerCarousel
              bannerList={banner_list}
              ref={this.carouselRef}
              carouselChange={this.carouselChange}
              routeChange={this.goBanner}
              height={"436px"}
            />
            {/* <Carousel autoplay>
              {banner_list.map((item) => (
                <div
                  key={item.id}
                  className="cc-top-img"
                  onClick={() => this.goBanner(item)}
                >
                  <div
                    style={{
                      width: "100%",
                      height: "436px",
                      background: `url(${item.banner_link}) no-repeat center`,
                      backgroundSize: "cover",
                    }}
                  ></div>
                </div>
              ))}
            </Carousel> */}
          </div>
          <VideoScreen />
        </div>
      </div>
    );
  }
}

export default CloudClassroom;
