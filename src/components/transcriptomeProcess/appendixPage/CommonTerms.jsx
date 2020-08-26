import React from "react";
import { Table } from "antd";

const appendixPage_one = require("../../../image/appendixPage-one.png");
const appendixPage_two = require("../../../image/appendixPage-two.png");
const appendixPage_three = require("../../../image/appendixPage-three.png");
const appendixPage_four = require("../../../image/appendixPage-four.png");
const introduce_first = require("../../../image/introduce-first.png");

const columns = [
  {
    title: "测序错误率",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "Q值",
    dataIndex: "code",
    key: "code",
    align: "center"
  }
];
const data = [
  {
    key: "1",
    name: "5%",
    code: "13"
  },
  {
    key: "2",
    name: "1%",
    code: "20"
  },
  {
    key: "3",
    name: "0.1%",
    code: "30"
  },
  {
    key: "4",
    name: "0.01%",
    code: "40"
  }
];

const columns1 = [
  {
    title: "测序错误率",
    dataIndex: "name",
    key: "name",
    align: "center",
    colSpan: 0
  },
  {
    title: "Q值",
    dataIndex: "code",
    key: "code",
    align: "center",
    colSpan: 0
  },
  {
    title: "des",
    dataIndex: "des",
    key: "des",
    align: "center",
    colSpan: 0
  }
];

const data1 = [
  {
    key: "1",
    name: "ctg123",
    code: "PFAM gene",
    des: "1000 5000 . + . ID=gene001;Name=EDEN"
  },
  {
    key: "2",
    name: "ctg123",
    code: "PFAM TF_binding_site",
    des: "1000 1012 . + . Parent=gene001"
  },
  {
    key: "3",
    name: "ctg123",
    code: "PFAM mRNA",
    des: "1050 5000 . + . ID=mRNA001;Parent=gene001"
  },
  {
    key: "4",
    name: "ctg123",
    code: "PFAM mRNA",
    des: "1050 5000 . + . ID=mRNA002;Parent=gene001"
  },
  {
    key: "5",
    name: "ctg123",
    code: "PFAM exon",
    des: "1300 1500 . + . Parent=mRNA001"
  },
  {
    key: "6",
    name: "ctg123",
    code: "PFAM exon",
    des: "1050 1500 . + . Parent=mRNA001,mRNA002"
  },
  {
    key: "7",
    name: "ctg123 ",
    code: "PFAM CDS",
    des: "1201 3902 . + 0 ID=cds001;Parent=mRNA001"
  },
  {
    key: "8",
    name: "ctg123",
    code: "PFAM CDS",
    des: "3000 4600 . + 2 ID=cds001;Parent=mRNA001"
  },
  {
    key: "9",
    name: "ctg123",
    code: "PFAM CDS",
    des: "1201 1500 . + 1 ID=cds002;Parent=mRNA002"
  }
];

const columns3 = [
  {
    title: "优先级",
    dataIndex: "name",
    key: "name",
    align: "center"
  },
  {
    title: "Code",
    dataIndex: "code",
    key: "code",
    align: "center"
  },
  {
    title: "描述",
    dataIndex: "des",
    key: "des",
    align: "center"
  }
];

const data3 = [
  {
    key: "1",
    name: "1",
    code: "=",
    des: "内含子链完全匹配"
  },
  {
    key: "2",
    name: "2",
    code: "c",
    des: "包含"
  },
  {
    key: "3",
    name: "3",
    code: "j",
    des: "潜在的新转录本：至少有一个与已知转录本共享的可变剪切位点"
  },
  {
    key: "4",
    name: "4",
    code: "e",
    des:
      "一个外显子片段覆盖了一个已知外显子和至少10bp的已知内含子，可能是 mRNA 前体片段"
  },
  {
    key: "5",
    name: "5",
    code: "i",
    des: "转录本片段完全在一个已知内含子中"
  },
  {
    key: "6",
    name: "6",
    code: "o",
    des: "在外显子水平上基本覆盖一个已知转录本"
  },
  {
    key: "7",
    name: "7",
    code: "p",
    des: "可能是聚合酶产生的片段（包含在一个已知转录本的2k bases以内）"
  },
  {
    key: "8",
    name: "8",
    code: "r",
    des:
      "重复片段，当参考基因组序列有soft-masked碱基，并且转录本50%的碱基是小写时"
  },
  {
    key: "9",
    name: "9",
    code: "u",
    des: "未知片段，处在基因间区的转录本"
  },
  {
    key: "10",
    name: "10",
    code: "x",
    des: "外显子覆盖到已知基因的反链上"
  },
  {
    key: "11",
    name: "11",
    code: "s",
    des: "转录本的一个内含子覆盖到一个已知内含子的反链上，可能是比对错误导致的"
  },
  {
    key: "12",
    name: "12",
    code: "",
    des: "包含多种情况"
  }
];

const CommonTerms = () => {
  return (
    <div className="appendix-container">
      <div className="details-content">
        <div className="content-body">
          <div className="top-title">常用术语</div>
          <div className="content-body-details">
            <div className="article-container-title">FASTQ 格式</div>
            <p className="article-container">
              FASTQ 格式（
              <a
                target="_blank"
                rel="noopener noreferrer"
                href="http://en.wikipedia.org/wiki/FASTQ_format"
              >
                http://en.wikipedia.org/wiki/FASTQ_format
              </a>
              ）是一种文本格式，常用于存储生物学序列及其对应的质量分值。FASTQ
              格式文件可以采用文本编辑软件（如写字板、UltraEdit
              、EditPlus等工具）打开，由于文件较大，对电脑的内存要求较高。FASTQ
              格式中，每个 Read 由四行信息表示。
            </p>
            <p className="article-container">
              第一行为序列名称，以 @
              开头，其后是序列描述；第二行为碱基序列；第三行为 “+”
              号，不代表任何意义；第四行碱基质量，与第二行的碱基序列一一对应。示例如下：
            </p>
            <p className="article-container">
              @M00200:111:000000000-A6VNV:1:1101:15594:1337 1:N:06
            </p>
            <p className="article-container">
              ACGCGGGTATCTAATCCTGTTTGCTCCCCACGCTTTCGCGCCTCAGTGTCAGTTAC
            </p>
            <p className="article-container">+</p>
            <p className="article-container">
              ABABADBBDFFFGGGFGGGFGGHGBGHGGHGGGGGGHGGGGGGGHHGGFBGEGGEG
            </p>
          </div>
          <div className="content-body-details">
            <div className="article-container-title">质量值</div>
            <p className="article-container">
              我们使用 Sanger 质量值来评估下机数据的测序质量。质量值，简称 Q
              值，是碱基读取错误率 p 的取整映射结果，等于 Phred quality
              score，计算公式为：
            </p>
            <p className="article-container">Qphred = -10 log10 p</p>
            <p className="article-container">Phred quality score计算公式</p>
            <p className="article-container">
              测序错误率与 Q 值的简明对应方式如表2所示。
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Table
                columns={columns}
                dataSource={data}
                pagination={false}
                bordered
              />
            </div>
            <p className="article-container">
              不同的测序平台，采用不同的方案对FASTQ文件中的碱基进行质量编码， Q
              值与碱基质量的对应关系为：Q 值加上一个偏移数值，得到的结果按照
              ASCII 码值对照表（见表3）转换成对应的字符，参考信息如下所示：
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={appendixPage_one} alt="introduce_fourth" />
            </div>
            <p className="article-container">
              我们的FASTQ文件采用 Illumina 1.8+ 版本编码，将所有字符的 ASCII
              值减去偏移值 33，即可得到碱基的 Q 值。例如，字符 I
              的ASCII值为73，减去33 后得到
              40，那么该字符对应位置的碱基质量为40，测序错误率则为0.01%。
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">四分位数</div>
            <p className="article-container">
              四分位数是指把所有数值由小到大排列并分成四等份，处于第一和第三个分割点位置的数值就是四分位数。
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img
                src={appendixPage_two}
                alt="introduce_fourth"
                style={{ width: "50%" }}
              />
            </div>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">Sam / Bam 格式</div>
            <p className="article-container">
              Sam（sequence alignment/map format）是一种由 Sanger
              制定的序列比对格式标准，以 Tab
              为分割符的文本格式，可用文本编辑软件打开（如写字板、UltraEdit
              、EditPlus等工具），主要应用于测序序列比对到基因组上的结果表示，当然也可以表示任意的多重比对结果。当把
              fastq 文件比对到基因组上之后，我们通常会得到一个 Sam 或者 Bam
              为扩展名的文件。而 Bam 就是 Sam 的二进制文件(B 取自
              binary)，占用空间更小，不可打开，只能用 samtools 等软件转换为 Sam
              格式后打开。
            </p>
            <p className="article-container">
              Sam 分为两部分，注释信息（header section）和比对结果（alignment
              section）。注释信息可有可无，每一行都是以@开头，用不同的 tag
              表示不同的信息，tag 包括
              @HD（符合标准的版本、对比序列的排列顺序说明）、@SQ（参考序列说明）、@RG（比对上的序列说明）、@PG（使用的程序说明）、@CO（任意的说明信息）。比对结果部分的每一行表示一个片段（segment）的比对信息，包括11个必须的字段（mandatory
              fields）和一个可选的字段，字段之间用 Tab 分割。示例及介绍如下：
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img
                src={appendixPage_three}
                alt="introduce_fourth"
                style={{ width: "50%" }}
              />
            </div>
            <p className="article-container">1. QNAME，比对片段的编号</p>
            <p className="article-container">
              Sam 分为两部分，注释信息（header section）和比对结果（alignment
              section）。注释信息可有可无，每一行都是以@开头，用不同的 tag
              表示不同的信息，tag 包括
              @HD（符合标准的版本、对比序列的排列顺序说明）、@SQ（参考序列说明）、@RG（比对上的序列说明）、@PG（使用的程序说明）、@CO（任意的说明信息）。比对结果部分的每一行表示一个片段（segment）的比对信息，包括11个必须的字段（mandatory
              fields）和一个可选的字段，字段之间用 Tab 分割。示例及介绍如下：
            </p>
            <p className="article-container">
              2. FLAG，位标识，1 表示该 read 是 pair 中的一条（read 表示本条
              read，mate 表示 pair 中的另一条 read ），2 表示 pair
              一正一负地比对上参考序列，4 表示这条 read 没有比对上，8 表示 mate
              没有比对上，16 表示这条 read 比对上负链，32 表示 mate
              比对上负链，64 表示这条 read 是 read1，128 表示这条 read 是 read2
              等，FLAG 的值是符合情况的数字相加总和，即83=（64+16+2+1）表示该
              read 为 read1，比对到负链上，其 mate 比对到正链上
            </p>
            <p className="article-container">3. RNAME，参考序列的编号</p>
            <p className="article-container">
              4. POS，比对上的位置，注意是从1开始计数，如果没有比对上，此处为0
            </p>
            <p className="article-container">
              5. MAPQ，比对的质量，越高则位点越独特，计算方法：Q = -10 log
              10p，p 是该序列不来自这个位点的估计值
            </p>
            <p className="article-container">
              6. CIGAR（Compact Idiosyncratic Gapped Alignment
              Report），使用数字加字母表示比对结果，如 M 表示 match/mismatch，I
              表示 insertion，D 表示 deletion等，数字表示碱基个数，即 42M4I5M
              为该序列42个碱基匹配，4个 insertion，5个碱基匹配
            </p>
            <p className="article-container">
              7. RNEXT，mate 的名称，如果没有 mate，用 * 表示
            </p>
            <p className="article-container">
              8. PNEXT，mate 的位置，如果没有 mate，用 0 表示
            </p>
            <p className="article-container">
              9. TLEN， paired reads 间的距离，当 mate
              序列位于本序列上游时该值为负值，如果比对区域仅有一个区段，或者不可用时，此处为0
            </p>
            <p className="article-container">10.SEQ，read 序列</p>
            <p className="article-container">11.QUAL，read 质量</p>
            <p className="article-container">
              12.Optional Fields，可选字段，格式如：TAG:TYPE:VALUE，其中 TAG
              由两个大写字母组成，每个 TAG 代表一类信息，如 AS
              表示匹配的得分，XS 表示第二好的匹配得分，YS表示 mate
              序列匹配的得分等，TYPE 表示 TAG
              对应值的类型，可以是字符串（Z）、整数（i）等
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">RPKM / FPKM</div>
            <p className="article-container">
              不同样品过滤后获得的数据量不可能完全一致，不同基因长度也有很大差异。为了能够在样品内（不同基因）以及样品间（不同分组）比较基因的表达量，
              需要采用 FPKM 对表达量进行标准化（Normalization）。
            </p>
            <p className="article-container">
              FPKM（Fragments Per Kilobase Million），为每百万 Reads
              中来自某一基因每千碱基长度的 Reads
              数目，是一种普遍采用的基因表达量标准化方法，这种方法同时考虑了测序深度和基因长度对基因表达量计数的影响。其计算公式如下所示：
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={introduce_first} alt="introduce_first" />
            </div>
            <p className="article-container">
              目前以FPKM为基准的表达量标准化方法逐渐被其他统计学方法所取代，但是作为一种绝对化的标准化方法，其生物学意义明确，利于不同项目之间比较。在有参转录组当中，
              我们一般认为 FPKM&gt;1 的基因是表达的。这个阈值是主流杂志推荐的，
              也能够很好的反应基因的表达水平。
            </p>
            <p className="article-container">
              此外，也可通过 RPKM 值描述基因表达量，FPKM 与 RPKM
              计算方法基本一致，不同点在于： 对于 Pair-End 测序，每个 Fragments
              会有两个 Reads，FPKM 只计算两个 Reads 能比对到同一个转录本的
              Fragments 数量， RPKM 计算是比对到转录本的 Reads 数量。
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">GFF /GTF 格式</div>
            <p className="article-container">
              gff 格式是一种 Sanger 研究所定义的，可以简单方便地描述 DNA、RNA
              以及蛋白质序列的特征的数据格式，已经成为序列注释的通用格式，许多软件都支持输入或者输出
              gff 格式。每一行代表一个特征条目（如基因、转录本、CDS、exon
              等），每行有9列，以 Tab
              为分割符，每列分别列出该特征条目的一些信息。 gff
              可用文本编辑软件打开（如写字板、UltraEdit 、EditPlus
              等工具）。目前 gff 的最新版本是版本3。示例如下：
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Table columns={columns1} dataSource={data1} pagination={false} />
            </div>
            <p className="article-container">
              1. 序列编号，可能是染色体或者 scaffold 的名称
            </p>
            <p className="article-container">
              2. 来源，产生这一特征条目的程序、数据库或者项目
            </p>
            <p className="article-container">
              3. 类型，如
              gene，transcript，CDS，mRNA，exon，five/three_prime_utr，start/stop_codon等
            </p>
            <p className="article-container">
              4. 起始位点，这一特征条目在序列上的起始位置，从1开始计数
            </p>
            <p className="article-container">
              5. 终止位点，这一特征条目在序列上的终止位置，不能大于序列的长度
            </p>
            <p className="article-container">
              6. 得分，是注释信息可能性的说明，可以是序列相似性比对时的 E-values
              值或者基因预测是的 P-values 值。“.”表示为空
            </p>
            <p className="article-container">
              7. 序列的方向， + 表示正义链, - 反义链 , ? 表示未知
            </p>
            <p className="article-container">
              8. 相位，仅对类型为 “CDS”的条目有效，有效值为0、1、2，0
              表示这一特征条目的第一个碱基是一个密码子的第一个碱基，1
              表示这一特征条目的第二个碱基是一个密码子的第一个碱基，以此类推
            </p>
            <p className="article-container">
              9.
              属性，以多个键值对组成的注释信息描述，键与值之间用“=”，不同的键值对用“;”隔开，一个键可以有多个值，不同值用“,”分割。键可以为ID（该特征条目的编号，在一个gff文件中必须唯一），Name（该特征条目的名称，可以重复），Parent（该特征条目的父级特征条目，值为父级特征条目的编号，比如外显子所属的转录本编号，转录本所属的基因的编号。值可以为多个）等
            </p>
            <p className="article-container">
              gtf 格式与 gff
              格式前8列基本相同，不同之处在于第9列，虽然同样是标签与值配对的情况，但
              gtf
              格式的标签与值之间以空格分开，且每个属性之后都要有分号;（包括最后一个属性），而且第9列必须以
              gene_id 以及 transcript_id 开头。
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">可变剪切事件</div>
            <p className="article-container">
              可变剪切（或选择性剪切）指有些基因的一个mRNA前体通过不同的剪接方式（选择不同的剪接位点）产生不同的mRNA剪接异构体。一般认为，可变剪接有5种基本形式：①内含子保留；②可变的5’端；③可变的3’端；④跳过外显子；⑤互斥外显子(一组外显子中只能有一个表达)。也有分为7种形式的，即以上5种可变剪切形式加上可变的第一个或最后一个外显子，而这两种形式更有可能是可变启动子、可变polyA位点造成的。如下图：
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <img src={appendixPage_four} alt="introduce_first" />
            </div>
            <p className="article-container">
              ASprofile 软件则将可变剪接事件分为12类：
            </p>
            <p className="article-container">
              1）TSS: Alternative 5' first exon，可变的第一个外显子
            </p>
            <p className="article-container">
              2）TTS: Alternative 3' last exon ，可变的最后一个外显子
            </p>
            <p className="article-container">
              3）SKIP: Skipped exon，跳过单个外显子
            </p>
            <p className="article-container">
              4）XSKIP: Approximate SKIP，跳过单个外显子（模糊边界）
            </p>
            <p className="article-container">
              5）MSKIP: Multi-exon SKIP，跳过多个外显子
            </p>
            <p className="article-container">
              6）XMSKIP: Approximate MSKIP，跳过多个外显子（模糊边界）
            </p>
            <p className="article-container">
              7）IR: Intron retention，单个内含子保留
            </p>
            <p className="article-container">
              8）XIR: Approximate IR，单个内含子保留（模糊边界）
            </p>
            <p className="article-container">
              9）MIR: Multi-IR，多个内含子保留
            </p>
            <p className="article-container">
              10）XMIR: Approximate MIR，多个内含子保留（模糊边界）
            </p>
            <p className="article-container">
              11）AE: Alternative exon ends，exon 的5'或3'端可变
            </p>
            <p className="article-container">
              12）XAE: Approximate AE，exon的5'或3'端可变（模糊边界）
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">FASTA 格式</div>
            <p className="article-container">
              在生物信息学中，FASTA格式（又称为Pearson格式），是一种基于文本用于表示核苷酸序列或氨基酸序列的格式，可用文本编辑软件打开（如写字板、UltraEdit
              、EditPlus等工具）。序列文件的第一行是由大于号“&gt;”或分号“;”打头的任意文字说明（习惯常用“&gt;”作为起始），用于序列标记。从第二行开始为序列本身，只允许使用既定的核苷酸或氨基酸编码符号。通常核苷酸符号大小写均可，而氨基酸常用大写字母。文件每行的字母一般不应超过80个字符。示例如下：
              (一组外显子中只能有一个表达)。也有分为7种形式的，即以上5种可变剪切形式加上可变的第一个或最后一个外显子，而这两种形式更有可能是可变启动子、可变polyA位点造成的。如下图：
            </p>

            <p className="article-container">&gt;Seq1</p>
            <p className="article-container">
              ADQLTEEQIAEFKEAFSLFDKDGDGTITTKELGTVMRSLGQNPTEAELQDMINEVDAD*
            </p>
          </div>

          <div className="content-body-details">
            <div className="article-container-title">Class Code</div>
            <p className="article-container">
              Class Code 是 Stringtie
              给予拼接后的转录本与已知基因和转录本的位置关系的描述。
            </p>
            <div style={{ textAlign: "center", padding: "20px" }}>
              <Table
                columns={columns3}
                dataSource={data3}
                pagination={false}
                bordered
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
export default CommonTerms;
