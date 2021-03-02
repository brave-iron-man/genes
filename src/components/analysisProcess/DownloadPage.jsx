import React from "react";
import { Table, message } from "antd";
import { storageFn } from "../../utils/utils";
import { IconFontSymbol } from "../common/IconFontComponent";
import { history } from "../../App";

const columns = [
  {
    title: "资料名称",
    dataIndex: "name",
    width: "70%"
  },
  {
    title: "下载地址",
    dataIndex: "downloads",
    align: "center",
    render: value => {
      if (value.length == 2) {
        return (
          <div>
            <a onClick={() => downloadClick(value[0])}>英文原版下载</a>
            {value[1] != "" && (
              <a
                style={{ marginLeft: "10px" }}
                onClick={() => downloadClick(value[1])}
              >
                中文翻译版下载
              </a>
            )}
          </div>
        );
      } else {
        return <a onClick={() => downloadClick(value[0])}>下载</a>;
      }
    }
  }
];

if (!storageFn("token")) {
  message.error("请先登录!");
  history.push({
    pathname: "/login"
  });
}

const downloadClick = value => {
  if (!storageFn("token")) {
    message.error("登陆后才能下载!");
    return false;
  }
  window.location.href = value;
};

const dataSource = [
  {
    key: "1",
    name: "2021微生物组投稿选刊推荐",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/2021%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E6%8A%95%E7%A8%BF%E9%80%89%E5%88%8A%E6%8E%A8%E8%8D%90.pdf"
    ]
  },
  {
    key: "16",
    name: "Illumina-NovaSeq-6000-测序平台参数介绍",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/Illumina-NovaSeq-6000-%E6%B5%8B%E5%BA%8F%E5%B9%B3%E5%8F%B0%E5%8F%82%E6%95%B0%E4%BB%8B%E7%BB%8D.pdf"
    ]
  },
  {
    key: "17",
    name: "PacBio-Sequel-II-测序平台参数介绍",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/PacBio-Sequel-II-%E6%B5%8B%E5%BA%8F%E5%B9%B3%E5%8F%B0%E5%8F%82%E6%95%B0%E4%BB%8B%E7%BB%8D.pdf"
    ]
  },
  {
    key: "2",
    name: "《遗传》：微生物组数据分析方法与应用",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E9%81%97%E4%BC%A0-%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E6%95%B0%E6%8D%AE%E5%88%86%E6%9E%90%E6%96%B9%E6%B3%95%E4%B8%8E%E5%BA%94%E7%94%A8.pdf"
    ]
  },
  {
    key: "3",
    name: "《生物工程学报》：微生物组测序与分析专题序言",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E7%94%9F%E7%89%A9%E5%B7%A5%E7%A8%8B%E5%AD%A6%E6%8A%A5-%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E6%B5%8B%E5%BA%8F%E4%B8%8E%E5%88%86%E6%9E%90%E4%B8%93%E9%A2%98%E5%BA%8F%E8%A8%80.pdf"
    ]
  },
  {
    key: "4",
    name: "《生物工程学报》：微生物组测序与分析专家共识",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E7%94%9F%E7%89%A9%E5%B7%A5%E7%A8%8B%E5%AD%A6%E6%8A%A5-%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E6%B5%8B%E5%BA%8F%E4%B8%8E%E5%88%86%E6%9E%90%E4%B8%93%E5%AE%B6%E5%85%B1%E8%AF%86.pdf"
    ]
  },
  {
    key: "5",
    name:
      "《中国科学基金》：从国家自然科学基金申请和评审程序探讨如何提高申请书质量",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E4%BB%8E%E5%9B%BD%E5%AE%B6%E8%87%AA%E7%84%B6%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E7%94%B3%E8%AF%B7%E5%92%8C%E8%AF%84%E5%AE%A1%E7%A8%8B%E5%BA%8F%E6%8E%A2%E8%AE%A8%E5%A6%82%E4%BD%95%E6%8F%90%E9%AB%98%E7%94%B3%E8%AF%B7%E4%B9%A6%E8%B4%A8%E9%87%8F.pdf"
    ]
  },
  {
    key: "6",
    name:
      "《中国科学基金》：从形式审查角度谈如何撰写国家自然科学基金项目申请书",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E4%BB%8E%E5%BD%A2%E5%BC%8F%E5%AE%A1%E6%9F%A5%E8%A7%92%E5%BA%A6%E8%B0%88%E5%A6%82%E4%BD%95%E6%92%B0%E5%86%99%E5%9B%BD%E5%AE%B6%E8%87%AA%E7%84%B6%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E9%A1%B9%E7%9B%AE%E7%94%B3%E8%AF%B7%E4%B9%A6.pdf"
    ]
  },
  {
    key: "7",
    name: "《中国科学基金》：国家自然科学基金申请注意事项",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E5%9B%BD%E5%AE%B6%E8%87%AA%E7%84%B6%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E7%94%B3%E8%AF%B7%E6%B3%A8%E6%84%8F%E4%BA%8B%E9%A1%B9.pdf"
    ]
  },
  {
    key: "8",
    name:
      "《中国科学基金》：国家自然科学基金管理类面上项目申请书撰写中的注意事项",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E5%9B%BD%E5%AE%B6%E8%87%AA%E7%84%B6%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E7%AE%A1%E7%90%86%E7%B1%BB%E9%9D%A2%E4%B8%8A%E9%A1%B9%E7%9B%AE%E7%94%B3%E8%AF%B7%E4%B9%A6%E6%92%B0%E5%86%99%E4%B8%AD%E7%9A%84%E6%B3%A8%E6%84%8F%E4%BA%8B%E9%A1%B9.pdf"
    ]
  },
  {
    key: "9",
    name: "《中国科学基金》：如何写好科学基金的立项依据和研究方案",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E5%A6%82%E4%BD%95%E5%86%99%E5%A5%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E7%9A%84%E7%AB%8B%E9%A1%B9%E4%BE%9D%E6%8D%AE%E5%92%8C%E7%A0%94%E7%A9%B6%E6%96%B9%E6%A1%88.pdf"
    ]
  },
  {
    key: "10",
    name: "《中国科学基金》：申请国家自然科学基金项目的一点体会",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E7%94%B3%E8%AF%B7%E5%9B%BD%E5%AE%B6%E8%87%AA%E7%84%B6%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E9%A1%B9%E7%9B%AE%E7%9A%84%E4%B8%80%E7%82%B9%E4%BD%93%E4%BC%9A.pdf"
    ]
  },
  {
    key: "11",
    name: "《中国科学基金》：申请国家自然科学基金：前期准备和项目申请书的撰写",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E7%94%B3%E8%AF%B7%E5%9B%BD%E5%AE%B6%E8%87%AA%E7%84%B6%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%EF%BC%9A%E5%89%8D%E6%9C%9F%E5%87%86%E5%A4%87%E5%92%8C%E9%A1%B9%E7%9B%AE%E7%94%B3%E8%AF%B7%E4%B9%A6%E7%9A%84%E6%92%B0%E5%86%99.pdf"
    ]
  },
  {
    key: "12",
    name: "《中国科学基金》：科学基金申请书撰写与表达",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/%E4%B8%AD%E5%9B%BD%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91-%E7%A7%91%E5%AD%A6%E5%9F%BA%E9%87%91%E7%94%B3%E8%AF%B7%E4%B9%A6%E6%92%B0%E5%86%99%E4%B8%8E%E8%A1%A8%E8%BE%BE.pdf"
    ]
  },
  {
    key: "13",
    name: "《Nature Reviews Microbiology》：微生物组分析最佳实践",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/Nature_Reviews_Microbiology-%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E5%88%86%E6%9E%90%E6%9C%80%E4%BD%B3%E5%AE%9E%E8%B7%B5.pdf",
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/Nature_Reviews_Microbiology-%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E5%88%86%E6%9E%90%E6%9C%80%E4%BD%B3%E5%AE%9E%E8%B7%B5-%E7%BF%BB%E8%AF%91.pdf"
    ]
  },
  {
    key: "14",
    name: "《Protein Cell》：扩增子和宏基因组数据分析实用指南",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/Protein_Cell-%E6%89%A9%E5%A2%9E%E5%AD%90%E5%92%8C%E5%AE%8F%E5%9F%BA%E5%9B%A0%E7%BB%84%E6%95%B0%E6%8D%AE%E5%88%86%E6%9E%90%E5%AE%9E%E7%94%A8%E6%8C%87%E5%8D%97.pdf",
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/Protein_Cell-%E6%89%A9%E5%A2%9E%E5%AD%90%E5%92%8C%E5%AE%8F%E5%9F%BA%E5%9B%A0%E7%BB%84%E6%95%B0%E6%8D%AE%E5%88%86%E6%9E%90%E5%AE%9E%E7%94%A8%E6%8C%87%E5%8D%97-%E7%BF%BB%E8%AF%91.pdf"
    ]
  },
  {
    key: "15",
    name:
      "《Nature Protocol》：人类肠道微生物组的高分子量DNA提取、纳米孔测序和宏基因组组装方法",
    downloads: [
      "https://genescloud.cn/data/public/ref_data/mdiv_ad/Nature_Protocol_%E4%BA%BA%E7%B1%BB%E8%82%A0%E9%81%93%E5%BE%AE%E7%94%9F%E7%89%A9%E7%BB%84%E7%9A%84%E9%AB%98%E5%88%86%E5%AD%90%E9%87%8FDNA%E6%8F%90%E5%8F%96%E3%80%81%E7%BA%B3%E7%B1%B3%E5%AD%94%E6%B5%8B%E5%BA%8F%E5%92%8C%E5%AE%8F%E5%9F%BA%E5%9B%A0%E7%BB%84%E7%BB%84%E8%A3%85%E6%96%B9%E6%B3%95.pdf",
      ""
    ]
  }
];

const DownloadPage = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body" style={{ paddingTop: "20px" }}>
          {/* <div
            className="top-title"
            style={{ fontWeight: "600", fontSize: "24px" }}
          > */}
          {/* <span style={{ color: "red", fontStyle: "italic" }}>NEW！</span>
            标书撰写大礼包 */}
          <IconFontSymbol
            icon="icon-bg_title"
            style={{
              fontSize: "270px",
              height: "100px"
            }}
          />
          {/* </div> */}
          <div className="content-body-details" style={{ paddingTop: "0px" }}>
            <p
              className="article-container"
              style={{ fontWeight: "800", fontSize: "20px", textIndent: "0" }}
            >
              派森诺回馈新老客户——助力国家自然科学基金申请，微生物组大礼包免费领！
            </p>

            <div className="article-container-new">
              <Table
                columns={columns}
                dataSource={dataSource}
                pagination={false}
                showHeader={false}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default DownloadPage;
